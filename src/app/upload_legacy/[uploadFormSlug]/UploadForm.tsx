"use client";

import { api } from "@/utils/api";

export const UploadForm = () => {
  const { data: organization } = api.organization.getById.useQuery({
    id: 2,
  });

  return <span>{organization?.name}</span>;
};
