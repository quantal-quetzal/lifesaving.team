import { SpecialPurposeLayout } from "@/client/components/SpecialPurposeLayout";
import { NextPage } from "next";

const Page: NextPage = () => {
  return (
    <SpecialPurposeLayout
      title="Erfolgreich eingereicht"
      subtitle="Danke für die Mithilfe. Das Dokument wird nun überprüft. Sollte es Fragen oder Probleme mit dem Dokument geben melden wir uns, anderenfalls ist der Vorgang nun abgeschlossen. Diese Seite kann jetzt geschlossen werden."
    ></SpecialPurposeLayout>
  );
};

export default Page;
