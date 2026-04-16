import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
import { usePopup } from "~/providers/popup";

const Schema = z
  .object({
    password: z.string().min(8, { message: "Password must be at least 8 characters" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof Schema>;

export default function ResetPasswordPage() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const { showPopup } = usePopup();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(Schema) });

  const onSubmit = async ({ password }: FormValues) => {
    if (!token) {
      setError(t`Missing or invalid reset token.`);
      return;
    }
    setIsPending(true);
    setError(null);
    const { error: err } = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    setIsPending(false);
    if (err) {
      setError(err.message ?? t`Unable to reset password. The link may have expired.`);
      return;
    }
    showPopup({
      header: t`Success`,
      message: t`Your password has been reset. Please sign in.`,
      icon: "success",
    });
    router.push("/login");
  };

  return (
    <>
      <PageHead title={t`Reset password | kan.bn`} />
      <main className="h-screen bg-light-100 pt-20 dark:bg-dark-50 sm:pt-0">
        <div className="justify-top flex h-full flex-col items-center px-4 sm:justify-center">
          <div className="z-10 flex w-full flex-col items-center">
            <Link href="/">
              <h1 className="mb-6 text-lg font-bold tracking-tight text-light-1000 dark:text-dark-1000">
                kan.bn
              </h1>
            </Link>
            <p className="mb-10 text-3xl font-bold tracking-tight text-light-1000 dark:text-dark-1000">
              {t`Reset password`}
            </p>
            {!token ? (
              <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                <p className="text-md mt-2 text-center text-light-1000 dark:text-dark-1000">
                  <Trans>
                    Missing or invalid reset link. Please request a new one.
                  </Trans>
                </p>
                <div className="mt-4 text-center">
                  <Link href="/forgot-password" className="text-sm underline text-light-1000 dark:text-dark-1000">
                    <Trans>Request a new reset link</Trans>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="w-full rounded-lg border border-light-500 bg-light-300 px-4 py-10 dark:border-dark-400 dark:bg-dark-200 sm:max-w-md lg:px-10">
                <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                      <Input
                        type="password"
                        {...register("password", { required: true })}
                        placeholder={t`New password`}
                      />
                      {errors.password && (
                        <p className="mt-2 text-xs text-red-400">
                          {errors.password.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Input
                        type="password"
                        {...register("confirmPassword", { required: true })}
                        placeholder={t`Confirm new password`}
                      />
                      {errors.confirmPassword && (
                        <p className="mt-2 text-xs text-red-400">
                          {errors.confirmPassword.message}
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
                      <Trans>Reset password</Trans>
                    </Button>
                  </form>
                </div>
              </div>
            )}
          </div>
          <PatternedBackground />
        </div>
      </main>
    </>
  );
}
