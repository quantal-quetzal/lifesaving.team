import { SpecialPurposeLayout } from "@/client/components/SpecialPurposeLayout";
import { parseDateInput } from "@/client/components/athletes/NewAthleteForm";
import { Spinner } from "@/client/components/general/Spinner";
import { Button, IconButton } from "@/client/components/ui/Button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/client/components/ui/Form";
import { Input } from "@/client/components/ui/Input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/client/components/ui/Popover";
import { Separator } from "@/client/components/ui/Separator";
import { Calendar } from "@/client/components/ui/calendar";
import { cn } from "@/client/utils";
import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, Upload } from "lucide-react";
import { NextPage } from "next";
import { useRouter } from "next/router";
import { ReactNode, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const Step = ({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children?: ReactNode;
}) => {
  return (
    <li className="contents text-start">
      <div className="flex col-span-2 font-bold text-lg justify-center items-start">
        <div className="flex rounded-full bg-black text-white p-2 w-7 h-7 justify-center items-center">
          {step}
        </div>
      </div>
      <div className="col-span-10 flex flex-col items-start justify-start">
        <span className="font-bold text-lg">{title}</span>
        <div>{children}</div>
      </div>
    </li>
  );
};

const footer = `Deutsche Lebens-Rettungs-Gesellschaft
Ortsgruppe Neuenkirchen/Wettringen e. V.

Felix Gehring, Leiter Rettungssport
Schweringhook 18 | 48607 Ochtrup
Tel.: +49 17680067017
E-Mail: felix.gehring@neuenkirchen.dlrg.de | URL: neuenkirchen.dlrg.de

Rechtsform: eingetragener Verein (e.V.) Amtsgericht Steinfurt VR 20642
Vertretungsberechtigung gemäß § 26 BGB: Vorsitzender Günter Hemelt | stellv. Vorsitzender Michael van den Berg`;

const schema = z.object({
  uploaderEmail: z
    .string()
    .email("Bitte eine gültige E-Mail Adresse eingeben.")
    .min(1, "Bitte eine gültige E-Mail Adresse eingeben."),
  athleteName: z.string().min(1, "Bitte den Namen angeben."),
  dateOfBirth: z
    .string()
    .min(1, "Bitte das Geburtsdatum angeben.")
    .refine(
      (value) => {
        const regExp = /^(\d{4})-(\d{2})-(\d{2})$/;
        return regExp.test(value);
      },
      {
        message:
          "Ungültiges Datumsformat. Datum muss im Format TT.MM.JJJJ sein.",
      },
    ),
  signatureDate: z.date({
    required_error: "Wann wurde das Formular unterschrieben?",
  }),
  document: z.string().min(1, "Bitte das Dokument angeben."),
});

const Page: NextPage = () => {
  const router = useRouter();
  const {
    basePath,
    query: { uploadFormSlug },
  } = router;

  const {
    data: documentUploadForm,
    isError,
    isLoading,
  } = api.athleteUpload.documentUploadForm.useQuery(
    { uploadFormSlug: uploadFormSlug + "" },
    { enabled: !!uploadFormSlug, retry: 0 },
  );

  const { mutateAsync: athleteDocumentUploadUrl } =
    api.athleteUpload.athleteDocumentUploadUrl.useMutation();
  const { mutateAsync: storeAthleteDocument } =
    api.athleteUpload.storeAthleteDocument.useMutation();

  const form = useForm<z.infer<typeof schema>>({
    defaultValues: {
      uploaderEmail: "",
      athleteName: "",
      dateOfBirth: "",
      signatureDate: new Date(),
      document: "",
    },
    resolver: zodResolver(schema),
  });

  // Add a state to hold the file
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Function to handle file selection
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files[0]) {
      setSelectedFile(files[0]);
      form.setValue("document", files[0].name, { shouldValidate: true });
    } else {
      setSelectedFile(null);
      form.setValue("document", "", { shouldValidate: true });
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (values: z.infer<typeof schema>) => {
    setIsSubmitting(true);

    try {
      if (!documentUploadForm || !selectedFile) return;

      const { url, key } = await athleteDocumentUploadUrl({
        organizationId: documentUploadForm.organizationId,
        uploadFormSlug: documentUploadForm.slug,
        contentType: selectedFile.type,
      });

      const response = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": selectedFile.type, // Use the file's MIME type
        },
        body: selectedFile,
      });
      if (!response.ok) {
        throw new Error("File upload failed");
      }

      await storeAthleteDocument({
        organizationId: documentUploadForm.organizationId,
        uploadFormSlug: documentUploadForm.slug,
        uploaderEmail: values.uploaderEmail,
        athleteName: values.athleteName,
        dateOfBirth: values.dateOfBirth,
        signatureDate: values.signatureDate,
        key,
      });

      router.push(`${basePath}/upload/${uploadFormSlug}/success`);
    } catch (error) {
      router.push(`${basePath}/upload/${uploadFormSlug}/failure`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isError) {
    return (
      <SpecialPurposeLayout
        title="Fehler!"
        subtitle="Das ausgewählte Formular scheint nicht verfügbar zu sein."
      ></SpecialPurposeLayout>
    );
  }

  if (isLoading) {
    return (
      <SpecialPurposeLayout title="Bitte warten">
        <Spinner className="text-primary w-5 h-5" />
      </SpecialPurposeLayout>
    );
  }

  return (
    <SpecialPurposeLayout
      title="Selbsterklärung zum Gesundheitszustand"
      subtitle={`Mit dieser Selbsterklärung wird bestätigt, dass
      der Schwimmer oder die Schwimmerin ohne Gefahr für die eigene Gesundheit an einer rettungssportlichen Veranstaltung teilnehmen kann.`}
    >
      <ul className="grid grid-cols-12 w-full relative gap-y-4 text-sm">
        <Step step={1} title="Dokument herunterladen">
          <div className="flex flex-row">
            <a
              download="Selbsterklärung zum Gesundheitszustand.pdf"
              href="/forms/M3_002_17_Merkblatt_Gesundheitszustand_Seite_2.pdf"
              className="text-start underline text-blue-400"
            >
              Selbsterklärung zum Gesundheitszustand.pdf
            </a>
          </div>
        </Step>
        <Step step={2} title="Ausfüllen und unterschreiben">
          Elektronisch oder auf Papier ausfüllen und{" "}
          <span className="font-bold">sowohl vom Teilnehmer</span> als auch ggf.
          vom Sorgeberechtigten oder bestellten Betreuer unterschreiben lassen.
        </Step>
        <Step step={3} title="Einreichen">
          <span>
            Wir verstehen dass persönliche Gesundheitsdaten extrem sensibel
            sind. Das Dokument wird, egal ob auf Papier oder elektronisch
            entsprechend behandelt und nur so lange aufbewahrt und bestimmten
            Personen zugänglich gemacht, wie es für die Veranstaltung notwendig
            ist.
            <br />
            Das Formular kann in Papierform oder hier elektronisch eingereicht
            werden.
          </span>
          <Form {...form}>
            <form
              className="space-y-4 mt-4"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <FormField
                control={form.control}
                name="document"
                render={() => (
                  <FormItem>
                    <FormLabel>
                      Bild, Scan oder elektronisch unterschriebene PDF des
                      ausgefüllten Dokuments
                    </FormLabel>
                    <FormControl>
                      <Input
                        onChange={handleFileChange}
                        id="document"
                        type="file"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="uploaderEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-Mail Adresse</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="athleteName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name des Athleten/der Athletin</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dateOfBirth"
                render={({ field }) => {
                  const [value, setValue] = useState("");
                  useEffect(() => {
                    setValue(
                      field.value
                        ? format(new Date(field.value), "dd.MM.yyyy")
                        : "",
                    );
                  }, [field.value]);

                  return (
                    <FormItem>
                      <FormLabel>
                        Geburtsdatum des Athleten/der Athletin
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={value}
                          onChange={(e) => setValue(e.currentTarget.value)}
                          onBlur={() => {
                            const parsedDate = parseDateInput(value);
                            field.onChange(
                              parsedDate
                                ? parsedDate.toISOString().split("T")[0]
                                : undefined,
                            );
                          }}
                          type="text"
                          inputMode="numeric"
                          // pattern="[0-9]*"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
              <FormField
                control={form.control}
                name="signatureDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Datum der Unterschrift</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-[240px] pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground",
                            )}
                          >
                            {field.value ? (
                              format(field.value, "dd.MM.yyyy")
                            ) : (
                              <span>Wähle ein Datum</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          disabled={() => isSubmitting}
                          mode="single"
                          selected={field.value}
                          onSelect={(e) => e && field.onChange(e)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <IconButton
                loading={isSubmitting}
                disabled={isSubmitting}
                icon={Upload}
                title="Einreichen"
              >
                Einreichen
              </IconButton>
            </form>
          </Form>
        </Step>
      </ul>
      <Separator className="mt-4" />
      <p className="font-mono text-xs text-start whitespace-pre-line">
        {footer}
      </p>
    </SpecialPurposeLayout>
  );
};

export default Page;
