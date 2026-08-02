const CategoryShowcase = ({ title, items, accent }) => {
  return (
    <section className="rounded-[2rem] bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className={`text-sm font-semibold uppercase tracking-[0.25em] ${accent}`}>{title}</p>
          <h3 className="mt-2 text-2xl font-semibold text-slate-900">Curated for every kind of shopper</h3>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <div key={item.name} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-semibold text-slate-800">{item.name}</p>
            <p className="mt-2 text-sm text-slate-600">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CategoryShowcase;
