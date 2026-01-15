import PageWrapper from "../components/PageWrapper";

export default function Groups() {
  const groups = [
    { name: "HR Team", members: 12 },
    { name: "Finance Dept", members: 18 },
    { name: "IT Operations", members: 9 },
    { name: "Managers", members: 7 },
  ];

  return (
    <PageWrapper>
      <div className="max-w-6xl mx-auto bg-white shadow-lg p-8 rounded-3xl">
        <h1 className="text-3xl font-semibold mb-6 text-gray-900">
          Groups Overview
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {groups.map((g) => (
            <div
              key={g.name}
              className="rounded-2xl bg-[#FAFAFA] border border-gray-300 p-6 shadow-md hover:shadow-xl transition"
            >
              <p className="text-lg font-semibold text-gray-900">{g.name}</p>
              <p className="text-gray-600 mt-1">Members: {g.members}</p>
            </div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
