import { useElysiaClient } from "@/providers/Eden";
import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  ArrowRight,
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { AuthPageLayout } from "@/components/AuthPageLayout";
import { throwIfError } from "@/lib/api";

export function Signin() {
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const elysiaClient = useElysiaClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      const response = await elysiaClient.auth["sign-in"].post({
        email,
        password,
      });
      throwIfError(response, "Invalid credentials");
      return response.data;
    },
    onSuccess: () => {
      setTimeout(() => navigate("/dashboard"), 1000);
    },
  });

  return (
    <AuthPageLayout>
      <Card className="border-border/50 bg-card/80 backdrop-blur-xl shadow-2xl">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-xl tracking-tight">Welcome back</CardTitle>
          <CardDescription className="text-muted-foreground/80">
            Sign in to your OpenRouter account
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              mutation.mutate({
                email: emailRef.current!.value,
                password: passwordRef.current!.value,
              });
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/60" />
                <Input
                  id="email"
                  ref={emailRef}
                  type="email"
                  placeholder="you@example.com"
                  className="pl-10 h-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/60" />
                <Input
                  id="password"
                  ref={passwordRef}
                  type="password"
                  placeholder="Enter your password"
                  className="pl-10 h-10"
                  required
                />
              </div>
            </div>

            {mutation.isError && (
              <div className="flex items-start gap-2.5 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3.5 py-3">
                <AlertCircle className="size-4 shrink-0 mt-0.5" />
                <span>
                  {mutation.error?.message ||
                    "Something went wrong. Please try again."}
                </span>
              </div>
            )}

            {mutation.isSuccess && (
              <div className="flex items-start gap-2.5 text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3.5 py-3">
                <CheckCircle2 className="size-4 shrink-0 mt-0.5" />
                <span>Signed in! Redirecting to dashboard...</span>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-10 mt-2"
              disabled={mutation.isPending || mutation.isSuccess}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-foreground hover:underline underline-offset-4 font-medium transition-colors"
            >
              Sign up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </AuthPageLayout>
  );
}
