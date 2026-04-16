import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { authClient } from "@kan/auth/client";

import Button from "~/components/Button";
import Input from "~/components/Input";
import { PageHead } from "~/components/PageHead";
import PatternedBackground from "~/components/PatternedBackground";

const Schema = z.object({ email: z.string().email() });
type FormValues = z.infer<typeof Schema>;

export default function ForgotPasswordPage() {
  const [isSent, setIsSent] = useState(false);
  const [recipient, setRecipient] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(Schema) });

  const onSubmit = async ({ email }: FormValues) => {
    setIsPending(true);
    setError(null);
    const { error: err } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password",
    });
    setIsPending(false);
    if (err) {
      setError(err.message ?? t`Something went wrong. Please try again.`);
      return;
    }
    setRecipient(email);
    setIsSent(true);
  };

  return (
    <>
      <PageHead title={t`Forgot password | kan.bn`} />
      <main className="h-screen bg-light-100 pt-20 dark:bg-dark-50 sm:pt-0">
        <div className="justify-top flex h-full flex-col items-center px-4 sm:justify-center">
          <div className="z-10 flex w-full flex-col items-center">
            <Link href="/">
              <h1 className="mb-6 text-lg font-bold tracking-tight text-light-1000 dark:text-dark-1000">
                kan.bn
              </h1>
            </Link>
            <p className="mb-10 text-3xl font-bold tracking-tight text-light-1000 dark:text-dark-1000">
              {isSent ? t`Check your inbox` : t`Forgot password`}
            </p>
            {isSent ? (
              <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                <p className="text-md mt-2 text-center text-light-1000 dark:text-dark-1000">
                  <Trans>
                    If an account exists for {recipient}, we've sent a link to
                    reset your password.
                  </Trans>
                </p>
              </div>
            ) : (
              <div className="w-full rounded-lg border border-light-500 bg-light-300 px-4 py-10 dark:border-dark-400 dark:bg-dark-200 sm:max-w-md lg:px-10">
                <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                      <Input
                        {...register("email", { required: true })}
                        placeholder={t`Enter your email address`}
                      />
                      {errors.email && (
                        <p className="mt-2 text-xs text-red-400">
                          {t`Please enter a valid email address`}
                        </p>
                      )}
                    </div>
                    {error && (
                      <p className="text-xs text-red-400">{error}</p>
                    )}
                    <Button
                      isLoading={isPending}
                      fullWidth
                      size="lg"
                      variant="secondary"
                    >
                      <Trans>Send reset link</Trans>
                    </Button>
                  </form>
                </div>
              </div>
            )}
            <p className="mt-4 text-sm text-light-1000 dark:text-dark-1000">
              <Trans>
                Remember your password?{" "}
                <span className="underline">
                  <Link href="/login">Sign in</Link>
                </span>
              </Trans>
            </p>
          </div>
          <PatternedBackground />
        </div>
      </main>
    </>
  );
}
