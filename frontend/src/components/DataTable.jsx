// src/components/DataTable.jsx
import { motion } from "framer-motion";

export default function DataTable({ data }) {
  if (!data || data.length === 0) {
    return (
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-gray-500 text-center py-6"
      >
        No users found for current filter.
      </motion.p>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="overflow-hidden rounded-3xl border border-gray-200 shadow-lg bg-white"
    >
      <table className="w-full bg-white">
        
        {/* TABLE HEADER */}
        <thead className="bg-gray-900 text-white">
          <tr>
            <th className="px-6 py-4 text-left text-sm font-semibold tracking-wide">Name</th>
            <th className="px-6 py-4 text-left text-sm font-semibold tracking-wide">Email</th>
            <th className="px-6 py-4 text-center text-sm font-semibold tracking-wide">Status</th>
          </tr>
        </thead>

        {/* TABLE BODY */}
        <tbody className="divide-y divide-gray-100">
          {data.map((u, i) => (
            <motion.tr
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.05 }}
              whileHover={{
                backgroundColor: "rgba(243,244,246,0.7)", // gray-100 hover
                scale: 1.01,
              }}
              className="transition-all cursor-pointer"
            >
              {/* NAME */}
              <td className="px-6 py-3 text-gray-900 font-medium">{u.name}</td>

              {/* EMAIL */}
              <td className="px-6 py-3 text-gray-700">{u.email}</td>

              {/* STATUS */}
              <td className="px-6 py-3 text-center">
                <motion.span
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className={`
                    px-4 py-1.5 rounded-full text-xs font-semibold border
                    inline-flex items-center gap-1.5
                    ${
                      u.inEntra
                        ? "bg-emerald-100 text-emerald-700 border-emerald-300"
                        : "bg-rose-100 text-rose-700 border-rose-300"
                    }
                  `}
                >
                  {u.inEntra ? "✔ In Entra" : "✖ Not In Entra"}
                </motion.span>
              </td>

            </motion.tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  );
}
