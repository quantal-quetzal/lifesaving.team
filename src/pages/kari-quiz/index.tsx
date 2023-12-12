import { Question } from "@/client/components/kari-quiz/Question";
import { Result } from "@/client/components/kari-quiz/Result";
import { useKariQuiz } from "@/client/hooks/useKariQuiz";
import Image from "next/image";

const Page = () => {
  const { done, newQuiz, pastAnswers } = useKariQuiz();

  return (
    <div className="bg-muted  w-full h-screen flex items-center justify-center">
      <div className="flex flex-row w-full h-full max-w-[1024px] max-h-[800px] md:rounded-2xl overflow-hidden shadow-lg">
        <div
          id="left"
          className="flex-1 w-full h-full hidden md:block bg-gradient-to-br from-[#1689cd] to-[#9a2ecc] p-5" //bg-[#381c67]"
        >
          <div className="flex flex-row items-center gap-3 text-white font-bold">
            <Image
              src="/logo_plain.svg"
              alt="Logo Lifesaving Team"
              height="35"
              width="35"
            />
            Lifesaving Team
          </div>
        </div>
        <div id="right" className="flex-1 flex justify-center bg-white">
          <div className="w-full h-full flex flex-col gap-4 items-center justify-center p-5 text-center max-w-[400px]">
            {done ? <Result /> : <Question />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
