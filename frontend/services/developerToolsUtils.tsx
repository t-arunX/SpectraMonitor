import { apiClient } from "@/services/apiClient";

export const exportLogsAsFile = async (deviceId: string) => {
    const logs = await apiClient.getLogs(deviceId);

    const blob = new Blob([JSON.stringify(logs, null, 2)], {
        type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = `logs_${deviceId}_${Date.now()}.json`;
    a.click();

    URL.revokeObjectURL(url);
};
