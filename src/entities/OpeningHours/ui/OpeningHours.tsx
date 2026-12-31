import React, { useState, useCallback } from 'react';
import { useEachMinute } from 'shared/hooks/useEachMinute';
import { getBerlinDay } from 'shared/lib/openingHours';
import { Modal } from 'shared/ui/Modal';
import { OpenStatus } from 'shared/ui/OpenStatus';
import { PortalToBody } from 'shared/ui/Portals/PortalToBody';
import { OpeningHoursList } from '../components/OpeningHoursList';

import { type OpeningHoursProps } from '../types';
import cls from './OpeningHours.module.scss';

export const OpeningHours: React.FC<OpeningHoursProps> = ({ openingHours }) => {
  const [modalOpen, setModalOpen] = useState(false);

  const todayDay = useEachMinute(getBerlinDay);
  const todayHours = openingHours?.find(({ day }) => day === todayDay)?.hours;

  const handleOpenModal = useCallback(() => {
    setModalOpen(true);
  }, []);
  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
  }, []);
  if (!openingHours || openingHours.length === 0) return null;

  return (
    <>
      <div className={cls.openingHours}>
        <OpenStatus openingHours={openingHours} className={cls.openStatus} />
        {todayHours && (
          <p className={cls.openingHoursToday}>
            <span className={cls.openingHoursTodayLabel}>Today:</span> {todayHours}
          </p>
        )}
        <button className={cls.openingHoursButton} onClick={handleOpenModal} type="button">
          Show all days schedule
        </button>
      </div>

      {modalOpen && (
        <PortalToBody>
          <Modal closeOnEsc={true} onClose={handleCloseModal} widthOnDesktop={400}>
            <h3 className={cls.openingHoursTitle}>Opening Hours</h3>
            <OpeningHoursList openingHours={openingHours} todayDay={todayDay} />
          </Modal>
        </PortalToBody>
      )}
    </>
  );
};
