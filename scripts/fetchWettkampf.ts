import { promises as fs } from "fs";

type GldData = Array<{
  gldid: string;
  edvnummer: string;
  bezeichnung: string;
  name: string;
}>;

const MAX_RETRIES = 5;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchData = async (edvnummer: string, attempt = 0): Promise<boolean> => {
  try {
    const response = await fetch(
      `https://dlrg.net/service.php?doc=apps/liveergebnisse&modus=data&edvnummer=${edvnummer}&wkid=295`
    );

    if (!response.ok) {
      throw new Error(`Error fetching data for edvnummer ${edvnummer}`);
    }

    const text: string = await response.text();

    return !text.includes("error");
  } catch (error) {
    if (attempt < MAX_RETRIES) {
      const delayTime = Math.pow(2, attempt) * 1000; // exponential backoff
      console.error(
        `Error occurred for edvnummer ${edvnummer}, retrying after ${
          delayTime / 1000
        } seconds...`
      );
      await delay(delayTime);
      return fetchData(edvnummer, attempt + 1);
    } else {
      console.error(`Failed to fetch data for edvnummer ${edvnummer}`);
      return false;
    }
  }
};

const main = async (): Promise<void> => {
  const data: GldData = JSON.parse(
    await fs.readFile(`${__dirname}/data/combined_gliederungen.json`, "utf-8")
  );

  for (const [index, { edvnummer }] of data.entries()) {
    const result = await fetchData(edvnummer);
    if (result) {
      console.log(
        `Found data at https://dlrg.net/service.php?doc=apps/liveergebnisse&modus=data&edvnummer=${edvnummer}&wkid=295`
      );
      break;
    }

    if (index % 100 === 0) {
      console.log(`Processed ${index} edvnummern, continuing...`);
    }
  }
};

main().catch((error) => console.error(error));
