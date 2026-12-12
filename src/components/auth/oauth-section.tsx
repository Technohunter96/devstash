import { signInWithGitHub } from "@/actions/auth";
import GitHubSignInButton from "@/components/auth/github-sign-in-button";

interface OAuthSectionProps {
  // Accessible name for the icon-only GitHub button (differs between sign-in and register)
  label: string;
}

// "or" divider + GitHub button, shared so sign-in and register stay visually identical
export default function OAuthSection({ label }: OAuthSectionProps) {
  return (
    <>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">or</span>
        </div>
      </div>

      <div className="flex justify-center">
        <form action={signInWithGitHub}>
          <GitHubSignInButton label={label} />
        </form>
      </div>
    </>
  );
}
