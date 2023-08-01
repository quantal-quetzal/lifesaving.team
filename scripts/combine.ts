import { promises as fs } from "fs";
import { join, resolve } from "path";

type GldResponseItem = {
  gldid: string;
  edvnummer: string;
  bezeichnung: string;
  name: string;
};

const main = async (): Promise<void> => {
  const dirIndex = process.argv.indexOf("--dir");
  if (dirIndex === -1 || !process.argv[dirIndex + 1]) {
    console.error(
      'The "--dir" argument is required and must be followed by a valid directory path.'
    );
    return;
  }

  const dirPath = resolve(process.argv[dirIndex + 1]!);
  const files = await fs.readdir(dirPath);
  const gldFiles = files.filter(
    (file) => file.startsWith("gliederung_") && file.endsWith(".json")
  );

  if (gldFiles.length === 0) {
    console.error('No "gliederung_*.json" files found in the given directory.');
    return;
  }

  let results: GldResponseItem[] = [];
  const uniqueItems = new Map<string, GldResponseItem>();
  let totalEntries = 0;

  for (const file of gldFiles) {
    const filePath = join(dirPath, file);
    const data: GldResponseItem[] = JSON.parse(
      await fs.readFile(filePath, "utf-8")
    );
    totalEntries += data.length;

    for (const item of data) {
      if (!uniqueItems.has(item.edvnummer)) {
        uniqueItems.set(item.edvnummer, item);
        results.push(item);
      }
    }
  }

  await fs.writeFile(
    `${__dirname}/combined_gliederungen.json`,
    JSON.stringify(results)
  );
  console.log(`Combined data has been written to combined_gliederungen.json.`);
  console.log(`Total entries in all files: ${totalEntries}`);
  console.log(`Total unique entries after merging: ${results.length}`);
};

main().catch((error) => console.error(error));
