export default function Box({ title, err, children }: { title: string; err?: string; children: React.ReactNode }) {
  return (<section className="mx-auto max-w-sm px-5 py-14"><h1 className="mb-4 text-3xl">{title}</h1><div className="card grid gap-3">{children}{err && <p role="alert" className="text-sm text-red-700">{err}</p>}</div></section>);
}
