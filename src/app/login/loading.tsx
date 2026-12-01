import { Skeleton } from "@/components/ui/skeleton/skeleton";

export default function LoginLoading() {
  return (
    <div role="status" aria-label="Loading sign in" className="space-y-4">
      <h1 id="sign-in-heading" className="font-heading text-4xl">
        Sign in
      </h1>
      <Skeleton className="mb-7 h-4 w-4/5" />
      {[0, 1].map((index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
      <Skeleton className="h-11 w-full" />
    </div>
  );
}
