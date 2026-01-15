export default function Unauthorized() {
  return (
    <div className="w-full h-[80vh] flex flex-col justify-center items-center">
      <h1 className="text-4xl font-bold text-red-600">Unauthorized</h1>
      <p className="text-gray-600 text-lg mt-4">
        You do not have permission to access this page.
      </p>
    </div>
  );
}
