import { SpecialPurposeLayout } from "@/client/components/SpecialPurposeLayout";
import { NextPage } from "next";

const Page: NextPage = () => {
  return (
    <SpecialPurposeLayout
      title="Fehler"
      subtitle="Es ist ein Fehler aufgetreten. Bitte versuche es erneut oder wende dich an denjenigen, von dem du den Link zum Formular bekommen hast."
    ></SpecialPurposeLayout>
  );
};

export default Page;
