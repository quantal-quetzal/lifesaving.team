import { promises as fs } from "fs";

type GldResponse = Array<{
  gldid: string;
  edvnummer: string;
  bezeichnung: string;
  name: string;
}>;

// Generate all possible combinations from 'Aaa' to 'Zzz'
const generateCombinations = ({ only }: { only?: string }): string[] => {
  let combinations: string[] = [];
  for (let i = 65; i <= 90; i++) {
    const letter = String.fromCharCode(i);
    if (!only || letter === only) {
      for (let j = 97; j <= 122; j++) {
        for (let k = 97; k <= 122; k++) {
          const combination =
            letter + String.fromCharCode(j) + String.fromCharCode(k);
          combinations.push(combination);
        }
      }
    }
  }
  return combinations;
};

const MAX_RETRIES = 5; // Maximum number of retries.
const RETRY_DELAY = 500; // Delay for the first retry in milliseconds.

const fetchGldData = async (
  combination: string,
  retryCount = 0
): Promise<GldResponse> => {
  try {
    const response = await fetch(
      `https://dlrg.net/apps/gliederungsdatenPublic?page=gliederungsService&output=json&gld=${combination}`
    );

    if (!response.ok || !response.body) {
      throw new Error(`Error fetching data for combination ${combination}`);
    }

    const text: string = await response.text();
    let data: GldResponse = [];

    if (text !== "") {
      data = JSON.parse(text);
    }

    return data;
  } catch (error) {
    console.error(
      `Error on attempt ${retryCount + 1} for combination ${combination}:`,
      error
    );

    if (retryCount < MAX_RETRIES) {
      const delay = RETRY_DELAY * Math.pow(2, retryCount); // Exponential backoff.
      console.log(`Retrying after ${delay}ms...`);

      await new Promise((resolve) => setTimeout(resolve, delay)); // Wait before retrying.
      return fetchGldData(combination, retryCount + 1); // Recursive retry.
    } else {
      console.error(
        `Failed to fetch data for combination ${combination} after ${MAX_RETRIES} attempts.`
      );
      return [];
    }
  }
};

const main = async (): Promise<void> => {
  // Check if the "--only" argument is given and assign the next argument to the variable "only".
  const onlyIndex = process.argv.indexOf("--only");
  const only = (onlyIndex !== -1 && process.argv[onlyIndex + 1]) || undefined;

  console.log(`Generating combinations${only ? ` for ${only}` : ""}`);

  const combinations = generateCombinations({ only });

  for (const [index, combination] of combinations.entries()) {
    const data = await fetchGldData(combination);
    if (data.length > 0) {
      await fs.writeFile(
        `${__dirname}/data/gliederung_${combination}.json`,
        JSON.stringify(data)
      );
    }
    if (index % 676 === 0)
      console.log(`Processing ${combination[0]}** combinations`);
  }
};

main().catch((error) => console.error(error));
