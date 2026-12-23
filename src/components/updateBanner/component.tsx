import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { isElectron, isWindows } from "react-device-detect";
import "./updateBanner.css";

interface UpdateState {
  status: "idle" | "checking" | "downloading" | "downloaded" | "error";
  version: string;
  progress: number;
  downloadedMB: number;
  totalMB: number;
  error: string;
}

const UpdateBanner = () => {
  const { t } = useTranslation();
  const [state, setState] = useState<UpdateState | null>(null);
  const [isHidden, setIsHidden] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    if (!isElectron || !isWindows) return;
    const ipcRenderer = (window as any).electronAPI;
    if (!ipcRenderer) return;
    let alive = true;
    ipcRenderer
      .invoke("auto-update-state")
      .then((res: UpdateState) => {
        if (!alive || !res) return;
        setState(res);
        // 只有空闲时才主动发起检查，避免打断已完成的下载
        if (res.status === "idle") {
          ipcRenderer.invoke("auto-update-check").catch(() => {});
        }
      })
      .catch(() => {});
    // 主进程在检查/下载/下载完成时都会推送状态
    const off = ipcRenderer.on("auto-update-status", (next: UpdateState) => {
      if (alive && next) setState(next);
    });
    return () => {
      alive = false;
      if (typeof off === "function") off();
    };
  }, []);

  const status = state?.status;
  if (isHidden || (status !== "downloading" && status !== "downloaded")) {
    return null;
  }

  const version = state?.version ? `v${state.version}` : "";
  const progress = Math.max(2, Math.min(100, Number(state?.progress) || 0));

  return (
    <div className="update-banner">
      <div className="update-banner-head">
        <span className="update-banner-dot" />
        <span className="update-banner-title">
          {status === "downloaded"
            ? t("Update downloaded")
            : t("Downloading update")}
        </span>
        <span className="update-banner-version">{version}</span>
      </div>
      {status === "downloading" ? (
        <>
          <div className="update-banner-bar">
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="update-banner-hint">
            {state?.downloadedMB || 0} / {state?.totalMB || 0} MB
          </div>
        </>
      ) : (
        <div className="update-banner-actions">
          <button
            className="update-banner-later"
            type="button"
            onClick={() => setIsHidden(true)}
          >
            {t("Later")}
          </button>
          <button
            className="update-banner-now"
            type="button"
            disabled={isInstalling}
            onClick={async () => {
              setIsInstalling(true);
              try {
                await (window as any).electronAPI.invoke("auto-update-install");
              } catch (error) {
                setIsInstalling(false);
              }
            }}
          >
            {t("Restart to update")}
          </button>
        </div>
      )}
    </div>
  );
};

export default UpdateBanner;