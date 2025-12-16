import { Lock } from "lucide-react";

export function LockedComponent() {
    return (
        <div className="absolute inset-0 bg-black/60 z-50 flex flex-col items-center justify-center backdrop-blur-xl">
            {/* <div className="w-12 h-12 border-4 border-[#607AD6] border-t-transparent rounded-full animate-spin mb-4"></div> */}
            <div className="text-white font-semibold flex flex-col items-center gap-2">
                <Lock size={40} />
                <div>This feature is currently unavailable</div>
            </div>
        </div>
    );
}

export function NoDataComponent() {
    return (
        <div className="absolute inset-0 bg-black/60 z-50 flex flex-col items-center justify-center backdrop-blur-xl">
            {/* <div className="w-12 h-12 border-4 border-[#607AD6] border-t-transparent rounded-full animate-spin mb-4"></div> */}
            <div className="text-white font-semibold flex flex-col items-center gap-2">
                <Lock size={40} />
                <div>No Data Available</div>
            </div>
        </div>
    );
}