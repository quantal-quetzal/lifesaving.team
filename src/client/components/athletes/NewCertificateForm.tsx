import { api } from "@/utils/api";
import { certificateTypeArray } from "@/utils/athletes";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DatePickerPopover } from "../general/DatePickerPopover";
import { StyledForm } from "../general/StyledForm";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../shadcn/Form";
import { Input } from "../shadcn/Input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../shadcn/Select";

const schema = z
  .object({
    date: z.date(),
    type: z.enum(certificateTypeArray),
    examinerId: z.number().nullish(),
    examLocation: z.string(),
  })
  .refine(
    (data) => {
      if (data.type.startsWith("DRSA")) {
        return data.examinerId != null;
      }
      return true;
    },
    {
      message: "Examiner is required for DRSA.",
      path: ["examinerId"], // fields that this message will be associated with
    }
  )
  .refine(
    (data) => {
      if (data.type.startsWith("DRSA")) {
        return !!data.examLocation.trim();
      }
      return true;
    },
    {
      message: "Location is required for DRSA.",
      path: ["examLocation"], // fields that this message will be associated with
    }
  );

export const NewCertificateForm = ({
  athleteId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  athleteId: number;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const form = useForm<z.infer<typeof schema>>({
    defaultValues: {
      date: new Date(),
      type: "Seepferdchen",
      examinerId: null,
      examLocation: "",
    },
    resolver: zodResolver(schema),
  });

  const utils = api.useContext();
  const { data: examiners } = api.certificate.allExaminers.useQuery();
  const { mutateAsync: createCertificate } = api.certificate.create.useMutation(
    {
      onSettled: () => utils.athlete.invalidate(),
    }
  );

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      await createCertificate({ ...values, athleteId });

      if (afterSuccessfulSubmit) afterSuccessfulSubmit();
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  const isExaminerWithoutLicenseNumber = () => {
    const examinerId = form.getValues("examinerId");
    return examiners?.some(
      (e) => e.id === examinerId && !e.examinerLicenseNumber.trim()
    );
  };

  return (
    <Form {...form}>
      <StyledForm
        id="NewCertificateForm"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <FormControl>
                  <DatePickerPopover field={field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Certificate</FormLabel>
                <FormControl>
                  <Select
                    value={field.value}
                    onValueChange={(v) => field.onChange(v as any)}
                  >
                    <SelectTrigger className="w-[240px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Certificates</SelectLabel>
                        {certificateTypeArray.map((cert) => {
                          return (
                            <SelectItem key={`select_${cert}`} value={cert}>
                              {cert}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="examinerId"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Examiner</FormLabel>
                <FormControl>
                  <Select
                    value={field.value + ""}
                    onValueChange={(v) => field.onChange(Number(v))}
                  >
                    <SelectTrigger className="w-[240px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Examiner</SelectLabel>
                        {examiners?.map((examiner) => {
                          return (
                            <SelectItem
                              key={`select_${examiner.id}`}
                              value={examiner.id + ""}
                            >
                              <div className="flex flex-col items-start">
                                {examiner.examinerName}
                                {!!examiner.examinerLicenseNumber.trim() && (
                                  <span className="text-muted-foreground text-xs">
                                    {examiner.examinerLicenseNumber}
                                  </span>
                                )}
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormDescription>
                  <div className="flex flex-col gap-1">
                    {isExaminerWithoutLicenseNumber() && (
                      <span className="text-destructive">
                        Be careful using examiners without license numbers. It
                        may lead to incorrectly filled documents.
                      </span>
                    )}
                    <span>
                      Examiner not in list? Add him or her{" "}
                      <Link className="text-blue-500" href="/organization">
                        here
                      </Link>
                      .
                    </span>
                  </div>
                </FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="examLocation"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Exam Location</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormDescription>
                  Where was the certification obtained?
                </FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
        />
      </StyledForm>
    </Form>
  );
};
