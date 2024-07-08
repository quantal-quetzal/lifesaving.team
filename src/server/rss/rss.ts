import xml2js from "xml2js";
import { prisma } from "../db";
import { openAiFetch } from "../openai/openai";
import { downloadHTML, extractArticle } from "./readability";

type RSSChannel = {
  title: string;
  link: string;
  description: string;
  lastBuildDate?: Date;
  language?: string;
  imageUrl?: string;
  imageTitle?: string;
  imageLink?: string;
  imageWidth?: number;
  imageHeight?: number;
};

type RSSItem = {
  title: string;
  link: string;
  creator?: string;
  pubDate?: string;
  guid?: string;
  description?: string;
};

export const parseRSS = async ({
  url,
}: {
  url: string;
}): Promise<{ channel: RSSChannel; items: RSSItem[] }> => {
  try {
    // Fetch the RSS feed
    const response = await fetch(url);
    const xml = await response.text();

    // Parse the XML
    const parser = new xml2js.Parser();
    const rssObject = await parser.parseStringPromise(xml);

    // Extract the channel information
    const channelObj = rssObject?.rss?.channel[0];
    const imageObj = channelObj?.image[0];

    const channel: RSSChannel = {
      title: channelObj?.title[0],
      link: channelObj?.link[0],
      description: channelObj?.description[0],
      lastBuildDate: channelObj?.lastBuildDate
        ? new Date(channelObj.lastBuildDate[0])
        : undefined,
      language: channelObj?.language[0],
      imageUrl: imageObj?.url[0],
      imageTitle: imageObj?.title[0],
      imageLink: imageObj?.link[0],
      imageWidth: imageObj?.width
        ? parseInt(imageObj?.width[0], 10)
        : undefined,
      imageHeight: imageObj?.height
        ? parseInt(imageObj?.height[0], 10)
        : undefined,
    };

    // Extract the items
    const items = channelObj?.item || [];

    const rssItems: RSSItem[] = items.map((item: any) => ({
      title: item.title[0],
      link: item.link[0],
      creator: item["dc:creator"] ? item["dc:creator"][0] : undefined,
      pubDate: item.pubDate ? new Date(item.pubDate[0]) : undefined,
      guid: item.guid ? item.guid[0]["_"] : undefined,
      description: item.description ? item.description[0] : undefined,
    }));

    return { channel, items: rssItems };
  } catch (error) {
    console.error("Error parsing RSS feed:", error);
    throw error;
  }
};

export const fetchAndStoreRss = async ({ url }: { url: string }) => {
  const { channel, items } = await parseRSS({ url });

  const channelFromDb = await prisma.rssChannel.findUnique({
    where: { link: channel.link },
  });

  const upsertItems = async ({ channelId }: { channelId: bigint }) => {
    const promises = items.map(async (item) => {
      try {
        const link = item.link;
        const guid = item.guid ?? item.link;
        if (guid && link) {
          const html = await downloadHTML(link);
          const article = extractArticle(html);

          let eventDate: Date | undefined = undefined;
          if (article?.content) {
            const { message } = await openAiFetch({
              model: "gpt-3.5-turbo-0613",
              messages: [
                {
                  role: "system",
                  content:
                    'Wann findet diese Veranstaltung statt? Gib mir nur und ausschließlich ein Datum in ISO-8601 Format mit Zeitzone "+02:00". Kein weiterer Text oder irgendetwas anderes.',
                },
                { role: "user", content: article.content },
              ],
            });

            const parsedDate = new Date(message.content);
            if (parsedDate.toString() !== "Invalid Date") {
              eventDate = parsedDate;
            }
          }

          await prisma.rssItem.upsert({
            where: { guid },
            create: {
              ...item,
              guid,
              channel: { connect: { id: channelId } },
              content: article?.content.replace(/\t/g, "") ?? "",
              eventDate,
            },
            update: {
              ...item,
              content: article?.content.replace(/\t/g, "") ?? "",
              eventDate,
            },
          });
        }
      } catch (err: unknown) {
        console.error(`Upserting item ${item.guid ?? item.link} failed`, err);
      }
    });

    await Promise.all(promises);
  };

  if (channelFromDb) {
    const defaultDate = new Date("1970-01-01T00:00:00");
    if (
      (channel.lastBuildDate ?? defaultDate) >
      (channelFromDb?.lastBuildDate ?? defaultDate)
    ) {
      await prisma.rssChannel.update({
        where: { id: channelFromDb.id },
        data: channel,
      });
      await upsertItems({ channelId: channelFromDb.id });
    }
  } else {
    const { id: channelId } = await prisma.rssChannel.create({
      data: channel,
      select: { id: true },
    });
    await upsertItems({ channelId });
  }
};
