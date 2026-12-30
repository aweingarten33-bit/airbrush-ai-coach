/** Shown above any answer when the words suggest someone may want to die. */
export function CrisisLine() {
  return (
    <p role="alert" className="mt-3 rounded-2xl bg-highlight/55 p-4 text-left text-lg">
      If you are thinking about ending your life, or can't see a way through, call or text{" "}
      <a href="tel:988" className="font-semibold underline underline-offset-4">
        988
      </a>
      , day or night. It's free and private, and you don't have to be in danger to call.
    </p>
  );
}
