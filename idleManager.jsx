import { useEffect, useState } from 'react';
import { useIdleTimer } from 'react-idle-timer';

import { LoadingButton } from '@mui/lab';

import { CONFIG } from '../../config-global';
// import useIdleTimeout from '../../utils/useIdleTimeout';
import ConfirmDialog from '../confirm-dialog';
import { useAuthContext } from '../../auth/useAuthContext';

// ----------------------------------------------------------------------

const IdleManager = () => {
  const [openModal, setOpenModal] = useState(false);
  const { isAuthenticated, logout } = useAuthContext();
  const [showStay, setShowStay] = useState(true);
  const [countdown, setCountdown] = useState(10);

  const idleTimeout = 1000 * CONFIG.IDLE_TIME;

  const handleIdle = () => {
    setOpenModal(true);
  };

  const { activate } = useIdleTimer({
    debounce: 500,
    disabled: !isAuthenticated,
    onPrompt: handleIdle,
    promptBeforeIdle: CONFIG.IDLE_TIME,
    timeout: idleTimeout,
  });

  /* eslint-disable */
  useEffect(() => {
    if (openModal && showStay) {
      const timer = setInterval(() => {
        if (countdown > 0) {
          setCountdown(countdown - 1);
        } else {
          setShowStay(false);
          setOpenModal(false);
          logout();
          clearInterval(timer);
        }
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [openModal, showStay, countdown]);
  /* eslint-enable */

  const resetCountdown = () => {
    setShowStay(true);
    setCountdown(10);
  };

  const handleStillHere = () => {
    setOpenModal(false);
    resetCountdown();
    activate();
  };

  const handleLogout = () => {
    logout();
    setOpenModal(false);
    resetCountdown();
  };

  return (
    <ConfirmDialog
      action={
        showStay ? (
          <LoadingButton color="primary" onClick={handleStillHere} variant="contained">
            Stay
          </LoadingButton>
        ) : null
      }
      content={`You are about to be logged out! ${showStay ? `Please stay or you'll be logged out in ${countdown} seconds.` : ''}`}
      onClose={handleLogout}
      open={openModal}
      SubButton="Logout"
      title="Session Inactivity"
    />
  );
};

export default IdleManager;
