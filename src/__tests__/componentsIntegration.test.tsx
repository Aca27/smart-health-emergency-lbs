import React from 'react';
import { describe, test, expect, jest } from '@jest/globals';
import { render, fireEvent } from '@testing-library/react-native';
import { HeaderBar } from '../components/HeaderBar';
import { TopSearchBar } from '../components/TopSearchBar';
import { NetworkStatusBar } from '../components/NetworkStatusBar';
import { HospitalListCard } from '../components/HospitalListCard';
import { PanicButtonModal } from '../components/PanicButtonModal';
import { INITIAL_USER_PROFILE, INITIAL_HOSPITALS_AND_RESCUE } from '../constants/mockData';

describe('Milestone 6 Component Integration Tests (UI Flows)', () => {
  test('HeaderBar renders brand title, vault count, profile initials, and fires modal triggers', async () => {
    const onOpenProfile = jest.fn();
    const onOpenVault = jest.fn();

    const { getByText } = await render(
      <HeaderBar
        userProfile={INITIAL_USER_PROFILE}
        onOpenProfile={onOpenProfile}
        onOpenVault={onOpenVault}
        vaultCount={3}
      />
    );

    expect(getByText('MEDRESCUE LBS')).toBeTruthy();
    expect(getByText('NA')).toBeTruthy();
    expect(getByText('3 Dok')).toBeTruthy();

    await fireEvent.press(getByText('Vault'));
    expect(onOpenVault).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByText('Nadila'));
    expect(onOpenProfile).toHaveBeenCalledTimes(1);
  });

  test('TopSearchBar emits search input and category filter changes', async () => {
    const onSearchChange = jest.fn();
    const onFilterChange = jest.fn();

    const { getByText, getByPlaceholderText } = await render(
      <TopSearchBar
        searchQuery=""
        onSearchChange={onSearchChange}
        filterCategory="all"
        onFilterChange={onFilterChange}
        poisCount={7}
        hospitalsCount={4}
        ambulancesCount={3}
      />
    );

    const input = getByPlaceholderText(/Cari RS UMM/i);
    await fireEvent.changeText(input, 'Hermina');
    expect(onSearchChange).toHaveBeenCalledWith('Hermina');

    await fireEvent.press(getByText('🏥 Rumah Sakit (4)'));
    expect(onFilterChange).toHaveBeenCalledWith('hospital');
  });

  test('NetworkStatusBar renders offline fallback queue and triggers reconnect & simulation', async () => {
    const onReconnect = jest.fn();
    const onToggleSimulateOffline = jest.fn();

    const { getByText } = await render(
      <NetworkStatusBar
        connectionStatus="disconnected"
        pendingQueueCount={2}
        appStateLabel="active"
        onReconnect={onReconnect}
        onToggleSimulateOffline={onToggleSimulateOffline}
      />
    );

    expect(getByText('🔴 OFFLINE — CACHE LOKAL AKTIF')).toBeTruthy();
    expect(getByText('2 sinyal antre untuk disinkronkan otomatis')).toBeTruthy();

    await fireEvent.press(getByText('🔄 Hubungkan'));
    expect(onReconnect).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByText('Kembali Online'));
    expect(onToggleSimulateOffline).toHaveBeenCalledTimes(1);
  });

  test('HospitalListCard shows SkeletonLoader when loading and renders POI actions when ready', async () => {
    const onSelectPoi = jest.fn();
    const onEmergencyDispatch = jest.fn();
    const onCallPhone = jest.fn();

    const loadingRender = await render(
      <HospitalListCard
        pois={[]}
        selectedPoiId={null}
        onSelectPoi={onSelectPoi}
        onEmergencyDispatch={onEmergencyDispatch}
        onCallPhone={onCallPhone}
        isLoading={true}
      />
    );
    expect(loadingRender.getByText('Memuat...')).toBeTruthy();

    const readyPois = INITIAL_HOSPITALS_AND_RESCUE.slice(0, 2).map((p, idx) => ({
      ...p,
      distanceKm: idx === 0 ? 0.53 : 0.12,
      etaMinutes: 1,
    }));

    const readyRender = await render(
      <HospitalListCard
        pois={readyPois}
        selectedPoiId={null}
        onSelectPoi={onSelectPoi}
        onEmergencyDispatch={onEmergencyDispatch}
        onCallPhone={onCallPhone}
        isLoading={false}
      />
    );

    expect(readyRender.getByText('RS Universitas Muhammadiyah Malang (RS UMM)')).toBeTruthy();
    await fireEvent.press(readyRender.getByText('🚨 Hubungi RS'));
    expect(onEmergencyDispatch).toHaveBeenCalledWith(readyPois[0]);

    await fireEvent.press(readyRender.getByText('⚡ Panggil Unit'));
    expect(onEmergencyDispatch).toHaveBeenCalledWith(readyPois[1]);
  });

  test('PanicButtonModal opens triage modal and triggers emergency dispatch with selected triage', async () => {
    const onTrigger = jest.fn();
    const onCancel = jest.fn();

    const { getByText } = await render(
      <PanicButtonModal
        visible={false}
        activeAlert={null}
        onTrigger={onTrigger}
        onCancel={onCancel}
      />
    );

    // Open triage selection modal
    await fireEvent.press(getByText('PANIC BUTTON'));
    expect(getByText('Aktivasi Sinyal Darurat Medis')).toBeTruthy();

    // Switch to P2 Urgent and broadcast signal
    await fireEvent.press(getByText(/P2: MENDESAK/i));
    await fireEvent.press(getByText('🚨 SIARKAN SINYAL'));

    expect(onTrigger).toHaveBeenCalledWith('P2_URGENT', 'Dibutuhkan ambulans segera!');
  });
});
