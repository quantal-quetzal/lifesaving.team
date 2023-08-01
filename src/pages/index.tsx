import { LandingFrame } from "@/client/components/landing/LandingFrame";
import { H1 } from "@/client/components/typography/Typography";
import { type NextPage } from "next";
import Image from "next/image";

/**
 * Got the idea from here: https://unbounce.com/landing-page-templates/minimalist/
 */
const Home: NextPage = () => {
  return (
    <LandingFrame title="Index">
      <div className="p-5 flex flex-col md:grid grid-cols-2 items-center gap-8">
        <div className="text-white flex flex-col gap-5">
          <H1>
            <span className="text-white">
              Manage your lifesaving team like never before
            </span>
          </H1>
          <p>
            See your athletes, manage their certificates, print their documents
            and track their performances, all in one place.
          </p>
        </div>
        <div className="">
          <Image
            className="-right-36"
            src="/macbook.png"
            alt="Macbook Air front with Lifesaving Team app showing on its screen"
            height="800"
            width="469"
          />
        </div>
      </div>
    </LandingFrame>
  );
};

export default Home;
