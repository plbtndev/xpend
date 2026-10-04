import { ApiStatus } from '../components/ApiStatus';

export function HomePage() {
  return (
    <section>
      <h1 className="text-3xl font-bold tracking-tight">Welcome to xpend</h1>
      <p className="mt-2 text-slate-600">
        Track your daily expenses and see where your money goes.
      </p>

      <div className="mt-6">
        <ApiStatus />
      </div>
    </section>
  );
}
