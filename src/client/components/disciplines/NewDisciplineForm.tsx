import { api } from "@/utils/api";
import { MeasuredUnit, Unit } from "@/utils/disciplines";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import { Form } from "../shadcn/Form";

const schema = z.object({
  value: z.number(),
  unit: z.nativeEnum(Unit),
  what: z.string().min(1),
  measuredUnit: z.nativeEnum(MeasuredUnit),
  lowerIsBetter: z.boolean(),
  laneLengthMeters: z.number().refine((meters) => [25, 50].includes(meters)),
});

export const NewDisciplineForm = ({
  beforeSubmit,
  afterSuccessfulSubmit,
  afterSubmit,
}: {
  beforeSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
  afterSubmit?: () => void;
}) => {
  const form = useForm<z.infer<typeof schema>>({
    defaultValues: {
      value: 200,
      unit: Unit.METERS,
      what: "",
      laneLengthMeters: 25,
      lowerIsBetter: true,
      measuredUnit: MeasuredUnit.HUNDREDTH_OF_A_SECOND,
    },
  });

  const { mutateAsync: createDiscipline } = api.discipline.create.useMutation();

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      await createDiscipline(values);

      if (afterSuccessfulSubmit) afterSuccessfulSubmit();
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <StyledForm
        id="NewDisciplineForm"
        onSubmit={form.handleSubmit(onSubmit)}
      ></StyledForm>
    </Form>
  );
};
