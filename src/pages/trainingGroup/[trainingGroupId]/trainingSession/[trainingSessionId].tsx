import type { GetServerSideProps } from "next";

// Old unit URLs lead to the group's new planning workspace; legacy data stays in the database.
export const getServerSideProps: GetServerSideProps = async ({ params }) => {
  const id = typeof params?.trainingGroupId === "string" ? params.trainingGroupId : "";
  return { redirect: { destination: id ? `/trainingGroup/${encodeURIComponent(id)}` : "/trainingGroup", permanent: false } };
};

export default function PreviousTrainingSessionPage() { return null; }
