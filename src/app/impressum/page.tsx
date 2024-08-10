import { LandingFrame } from "@/client/components/landing/LandingFrame";
import { H1 } from "@/client/components/typography/Typography";
import { type NextPage } from "next";

/**
 * Got the idea from here: https://unbounce.com/landing-page-templates/minimalist/
 */
const Home: NextPage = () => {
  return (
    <LandingFrame>
      <div className="p-5">
        <H1 className="text-white">Impressum</H1>
        <div className="mt-2 text-white">
          <p className="mb-1">Verantwortlich für diese Platform:</p>
          <p>Felix Gehring IT</p>
          <p>Schweringhook 18</p>
          <p>48607 Ochtrup</p>
          <a className="underline" href="mailto:felix@lifesaving.team">
            felix@lifesaving.team
          </a>
        </div>
      </div>
    </LandingFrame>
  );
};

export default Home;
