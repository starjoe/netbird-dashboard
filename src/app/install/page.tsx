"use client";

import { Modal } from "@components/modal/Modal";
import { AnnouncementBanner } from "@components/ui/AnnouncementBanner";
import { useIsMd } from "@utils/responsive";
import { createPortal } from "react-dom";
import AnnouncementProvider, {
  useAnnouncement,
} from "@/contexts/AnnouncementProvider";
import { useHydrated } from "@/hooks/useHydrated";
import SetupModal from "@/modules/setup-netbird-modal/SetupModal";

function InstallContent() {
  const mounted = useHydrated();
  const { bannerHeight } = useAnnouncement();
  const isMd = useIsMd();

  return (
    <>
      {mounted &&
        createPortal(
          <div
            className={
              "fixed top-0 left-0 right-0 z-[60] w-full pointer-events-auto"
            }
          >
            <AnnouncementBanner />
          </div>,
          document.body,
        )}
      <Modal onOpenChange={() => null} open={mounted}>
        <SetupModal
          showClose={false}
          style={{ marginTop: isMd ? 0 : bannerHeight + 13 }}
        />
      </Modal>
    </>
  );
}

export default function UnauthenticatedInstallModal() {
  return (
    <AnnouncementProvider>
      <InstallContent />
    </AnnouncementProvider>
  );
}
