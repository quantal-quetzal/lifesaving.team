import { openAiFetch } from "@/server/openai/openai";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";
import { autoSuggestionSystemPrompt } from "./autoSuggestionSystemPrompt";
// import { autoSuggestionSystemPrompt } from "./autoSuggestionSystemPrompt";

export const planRouter = createTRPCRouter({
  enhance: organizationProcedure
    .input(
      z.object({ start: z.string(), plan: z.string().nullable().optional() })
    )
    .mutation(async ({ input }) => {
      if (!input.plan) {
        return {
          planMarkdown: "",
          totalDistanceMeters: 0,
        };
      }

      const markdownSystemPrompt =
        "I'll give you a swim training session plan. Format it in the following markdown format and return only the markdown. In curly braces is what you need to determine and fill in. Leave the rest untouched.\n\n" +
        `# Trainingsplan

      ## {start formated in 'eee, dd.MM.yyyy HH:mm'} Uhr
      
      ###  Fokus
       {determine the focus of this session} 
      
      ---
      
      | Belastung                  | Übung         | Umfang                                      | ∑                                                |
      | -------------------------- | ------------- | ------------------------------------------- | ------------------------------------------------ |
      | {determine the intensity } | { the drill } | { how many meters does the drill comprise } | {the sum of meters up to this point in the plan} |
      
      {create one line per drill that you get}
      
      ### Notes
      {leave this empty, it's just space for the coach to note something down.}
      
      
      Below is a good example. For this input:

      200m Einschwimmen
      4x50m 12,5m Tauchen, 12,5m Kraulspring, 25m Brust locker
      4x200m 50m Kraulbeine, 50m Kraularme, 100m ganze Lage
      300m Ausschwimmen

      the following output is great:

      # Trainingsplan

      ## Mon, 19.06.2023 18:00 Uhr

      ### Fokus
      Technik und Ausdauer 

      ---

      | Belastung                  | Übung                                       | Umfang      | ∑   |
      | -------------------------- | ------------------------------------------- | ----------- | ---- |
      | Niedrig                    | 200m Einschwimmen                           | 200m        | 200m |
      | Mittel                     | 12,5m Tauchen, 12,5m Kraulspring, 25m Brust | 200m | 400m |
      | Hoch                       | 50m Kraulbeine, 50m Kraularme, 100m ganze Lage | 800m     | 1200m |
      | Niedrig                    | 300m Ausschwimmen                           | 300m        | 1500m |

      ### Notes


      Another example good example is this:

      150m beliebig
      4 x 50m Partnerübung:
         - Person 1: 12,5m Abschlag, 12,5m Brust
         - Person 2: 12,5m KBe, 12,5m BBe mit Brett, dann Wechsel
      2 x 50m
         - 12,5m Kraul, “2 links 2 rechts”
         - 12,5m Brust
         - 25m beliebig
      8 x 25m
         - 12,5m Kraul, halbe Vorwärtsrolle
         - 12,5m Rückenkraul
      3 x 100m
         - 25m Kraul mit starkem Beinschlag
         - 25m Brust
         - 50m beliebig

      With the following output:

      # Trainingsplan

## Mon, 19.06.2023 18:00 Uhr

### Fokus
Technik, Beinarbeit und Koordination

---

| Belastung                  | Übung                                             | Umfang        | ∑    |
| -------------------------- | ------------------------------------------------- | ------------- | ---- |
| Niedrig                    | beliebig                                          | 150m          | 150m |
| Mittel                     | 4x50m Partnerübung:<ul><li>Person 1: 12,5m Abschlag, 12,5m Brust;</li><li>Person 2: 12,5m KBe, 12,5m BBe mit Brett</li></ul> | 200m   | 350m |
| Mittel                     | 2x50m<ul><li>12,5m Kraul “2 links 2 rechts”,</li><li>12,5m Brust,</li><li>25m beliebig</li></ul>   | 100m   | 450m |
| Hoch                       | 8x25m<ul><li>12,5m Kraul mit halber Vorwärtsrolle,</li><li>12,5m Rückenkraul</li></ul>    | 200m   | 650m |
| Mittel                     | 3x100, <ul><li>25m Kraul mit starkem Beinschlag,</li><li>25m Brust,</li><li>50m beliebig</li></ul>   | 300m  | 850m |

### Notes
      `;

      const markdownResponse = await openAiFetch({
        model: "gpt-3.5-turbo-0613",
        messages: [
          {
            role: "system",
            content: markdownSystemPrompt,
          },
          {
            role: "user",
            content: JSON.stringify({ start: input.start, plan: input.plan }),
          },
        ],
      });

      const distanceResponse = { message: { content: "0" } };
      //  await openAiFetch({
      //   model: "gpt-3.5-turbo-0613",
      // // messages: [
      //   // {
      //   // role: "system",
      // // content:
      //   // "What's the total swim distance of this training session plan?" +
      //     // "Answer with only the number of meters and absolutely nothing else.",
      // // },
      // // {
      //   // role: "user",
      //   // content: JSON.stringify({ plan: markdownResponse.message.content }),
      //   // },
      //   // ],
      // });

      const totalDistanceMeters = Number(distanceResponse.message.content);
      const planMarkdown = markdownResponse.message.content;
      return { totalDistanceMeters, planMarkdown };
    }),
  autoSuggestion: organizationProcedure
    .input(z.object({ texts: z.array(z.string()) }))
    .mutation(async ({ input }) => {
      // TODO: Disabled for now
      if (1 === 1) return "";

      const response = await openAiFetch({
        stop: "\n",
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: autoSuggestionSystemPrompt,
          },
          ...input.texts.map((text) => {
            const message: { role: "user"; content: string } = {
              role: "user",
              content: text,
            };
            return message;
          }),
        ],
      });

      return response.message.content;
    }),
});
