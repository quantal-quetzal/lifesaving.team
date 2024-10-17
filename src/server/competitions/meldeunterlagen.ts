import xlsx from "node-xlsx";
import { Wettkampf } from "./competitionSchema";
import { Registrierung } from "./registrationSchema";

export const generateMeldeunterlagenXlsx = ({
  wettkampf,
  registrierung,
}: {
  wettkampf: Wettkampf;
  registrierung: Registrierung;
}) => {
  // Create a map of discipline IDs to their referenceId, or [strecke, name] if referenceId is not given
  const disciplineMap = new Map(
    wettkampf.disziplinen?.map((d) => [d.id, d.referenceId || d.name]) || [],
  );

  // Create a map for wertungsklasseId to wertungsklasse name
  const wertungsklasseMap = new Map(
    wettkampf.wertungsklassen?.wertungsklassen?.map((w) => [w.id, w.name]) ||
      [],
  );

  // Build the headers (static columns + dynamic discipline columns)
  const disciplineColumns = Array.from(disciplineMap.values());
  const headers = [
    "Nachname",
    "Vorname",
    "Jg",
    "Gliederung",
    "Altersklasse", // Will use the wertungsklasse name
    "Geschlecht",
    "Meldepunkte",
    ...disciplineColumns,
  ];

  // Prepare the data rows
  const rows =
    registrierung.teilnehmer?.starter?.map((starter) => {
      const {
        person: { vorname, nachname, geburtsjahrgang, geschlecht },
        wertungsklasseId,
        disziplinen, // The list of registered disciplines for this starter
        mehrkampfMeldepunkte,
      } = starter;

      // Get the name of the wertungsklasse (age group) by wertungsklasseId
      const wertungsklasseName =
        wertungsklasseMap.get(wertungsklasseId) || wertungsklasseId;

      // Create a "+" for each discipline the participant is starting in, matched by id
      const disciplineRow = Array.from(disciplineMap.keys()).map(
        (disciplineId) => {
          const isRegistered = disziplinen.some(
            (d) => d.disziplinId === disciplineId,
          );
          return isRegistered ? "+" : "";
        },
      );

      return [
        nachname,
        vorname,
        geburtsjahrgang,
        registrierung.gliederung, // Gliederung from registrierung
        wertungsklasseName, // Altersklasse (name of the wertungsklasse)
        geschlecht,
        mehrkampfMeldepunkte ?? "", // Optional meldepunkte
        ...disciplineRow, // Custom disciplines with "+" marking
      ];
    }) || [];

  // Combine headers and rows into one sheet data
  const sheetData = [headers, ...rows];

  // Create the XLSX buffer
  const buffer = xlsx.build([
    { name: "Meldung", data: sheetData, options: {} },
  ]);

  return buffer; // Return the buffer to be written to a file or sent as a response
};
