export default function StatCard({ icon, title, value, color }) {

    return (
        <div className={`p-5 rounded-2xl shadow-sm bg-white border border-gray-100 hover:shadow-md transition`}>
            <div className="flex items-center justify-between mb-2">
                <div className="text-2xl">{icon}</div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-${color}-50 text-${color}-600`}>
                    <i className="fa-solid fa-chart-simple"></i>
                </div>
            </div>
            <div className="text-gray-500 text-sm">{title}</div>
            <div className="text-2xl font-semibold">{value}</div>
        </div>

    );

}

