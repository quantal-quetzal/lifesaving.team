import { H6 } from "@/client/components/typography/Typography";
import { GetServerSidePropsContext, Redirect } from "next";
import { setCookie } from "nookies";

const InvitePage = () => {
  return (
    // This will never be visible, as the server already redirects after setting the cookie
    <div className="h-screen w-full flex flex-col items-center justify-center bg-muted">
      <H6>You are being redirected...</H6>
    </div>
  );
};

export async function getServerSideProps(
  context: GetServerSidePropsContext
): Promise<
  GetServerSidePropsContext<{}> | { redirect: Redirect } | { notFound: true }
> {
  const tokenParam = context.params?.token;
  const inviteToken = Array.isArray(tokenParam) ? tokenParam[0] : tokenParam;

  if (inviteToken) {
    setCookie(context, "invite", inviteToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== "development", // only set the cookie over https in production
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
      sameSite: "strict",
    });
  }

  return {
    redirect: {
      destination: `/invite/accept`,
      permanent: false,
    },
  };
}

export default InvitePage;
