// app/index.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SectionList, SafeAreaView, Modal, TextInput, Dimensions, Animated, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Swiper from 'react-native-swiper';
import DateTimePicker from '@react-native-community/datetimepicker';

import { ConvexProvider, ConvexReactClient, useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';

import { MonsterArena } from '../components/MonsterArena';
import { TaskCard } from '../components/TaskCard';
import { theme } from '../utils/theme';
import { sendReverseMotivationNotification } from '../utils/notifications';

const { width } = Dimensions.get('window');
const convex = new ConvexReactClient("https://reliable-woodpecker-357.eu-west-1.convex.cloud");

function MainAppScreen() {
    const [currentScreen, setCurrentScreen] = useState<'main' | 'history'>('main');

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [selectedTaskId, setSelectedTaskId] = useState<any>(null);

    const [isMultiDelayModalVisible, setIsMultiDelayModalVisible] = useState(false);
    const [isMultiCompleteModalVisible, setIsMultiCompleteModalVisible] = useState(false);
    const [selectedForDelay, setSelectedForDelay] = useState<string[]>([]);
    const [selectedForComplete, setSelectedForComplete] = useState<string[]>([]);

    const [taskTitle, setTaskTitle] = useState('');

    const [taskDate, setTaskDate] = useState(new Date());
    const [taskTime, setTaskTime] = useState(new Date());

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    const [toastMessage, setToastMessage] = useState('');
    const [toastAnim] = useState(new Animated.Value(-100));
    const [currentTime, setCurrentTime] = useState(Date.now());

    // TÜRKÇE API BAĞLANTILARI
    const serverTasks = useQuery(api.task.aktifGorevleriGetir) ?? [];
    const serverPastTasks = useQuery(api.task.gecmisGorevleriGetir) ?? [];
    const serverAnger = useQuery(api.task.canavarOfkesiGetir) ?? 0;

    const addTaskMutation = useMutation(api.task.gorevEkle);
    const toggleTaskMutation = useMutation(api.task.gorevDurumuDegistir);
    const updateTaskDetailsMutation = useMutation(api.task.gorevDetayGuncelle);
    const deleteTaskMutation = useMutation(api.task.aktifGorevSil);
    const deletePastTaskMutation = useMutation(api.task.gecmisGorevSil);
    const updateMonsterAngerMutation = useMutation(api.task.canavarOfkesiGuncelle);

    // MODAL AÇIKKEN ZAMAN SAYACINI DONDUR, TAKVİM BUG'INI ÖNLE
    useEffect(() => {
        if (isModalVisible || isMultiDelayModalVisible || isMultiCompleteModalVisible) return;
        const clockInterval = setInterval(() => setCurrentTime(Date.now()), 2000);
        return () => clearInterval(clockInterval);
    }, [isModalVisible, isMultiDelayModalVisible, isMultiCompleteModalVisible]);

    useEffect(() => {
        if (serverTasks.length > 0) {
            let overdueCount = 0;
            serverTasks.forEach((task: any) => {
                if (task.bitisTarihi && task.bitisTarihi < currentTime && !task.tamamlandiMi && task.durum !== 'ertelendi') {
                    overdueCount++;
                    updateTaskDetailsMutation({ id: task._id, baslik: task.baslik, bitisTarihi: task.bitisTarihi, durum: 'ertelendi' });
                }
            });
            if (overdueCount > 0) {
                const nextAnger = Math.min(100, serverAnger + (overdueCount * 5));
                updateMonsterAngerMutation({ ofkeSeviyesi: nextAnger });
                sendReverseMotivationNotification(nextAnger);
                showLocalToast(`${overdueCount} görev zaman aşımına uğradı!`);
            }
        }
    }, [serverTasks, currentTime]);

    const showLocalToast = (msg: string) => {
        setToastMessage(msg);
        Animated.sequence([
            Animated.timing(toastAnim, { toValue: 50, duration: 300, useNativeDriver: true }),
            Animated.delay(2200),
            Animated.timing(toastAnim, { toValue: -100, duration: 300, useNativeDriver: true })
        ]).start();
    };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(false);
        if (event.type === 'set' && selectedDate) { setTaskDate(selectedDate); }
    };

    const handleTimeChange = (event: any, selectedTime?: Date) => {
        setShowTimePicker(false);
        if (event.type === 'set' && selectedTime) { setTaskTime(selectedTime); }
    };

    const handleToggle = async (taskId: any, currentStatus: boolean) => {
        if (currentStatus) return;
        await toggleTaskMutation({ id: taskId, tamamlandiMi: true });
        await updateMonsterAngerMutation({ ofkeSeviyesi: Math.max(0, serverAnger - 5) });
        showLocalToast("Görev başarıyla arşivlendi.");
    };

    const handleDelete = async (taskId: any) => {
        await deleteTaskMutation({ id: taskId });
        // SİLİNEN GÖREVİN LİSTELERDEN ANINDA KAZINMASINI GARANTİLER
        setSelectedForComplete(prev => prev.filter(id => id !== taskId));
        setSelectedForDelay(prev => prev.filter(id => id !== taskId));
        showLocalToast("Görev kalıcı olarak silindi.");
    };

    const handleDeletePast = async (taskId: any) => {
        await deletePastTaskMutation({ id: taskId });
        showLocalToast("Arşivden temizlendi.");
    };

    const openAddModal = () => {
        setModalMode('add');
        setTaskTitle('');
        setTaskDate(new Date());
        setTaskTime(new Date());
        setIsModalVisible(true);
    };

    const openEditModal = (task: any) => {
        setModalMode('edit');
        setSelectedTaskId(task._id);
        setTaskTitle(task.baslik || ''); // Bozuk veri koruması
        setTaskDate(task.bitisTarihi ? new Date(task.bitisTarihi) : new Date());
        setTaskTime(task.bitisTarihi ? new Date(task.bitisTarihi) : new Date());
        setIsModalVisible(true);
    };

    const handleSaveForm = async () => {
        if (!taskTitle.trim()) {
            showLocalToast("Görev adı boş olamaz!");
            return;
        }
        const finalDateTime = new Date(taskDate);
        finalDateTime.setHours(taskTime.getHours(), taskTime.getMinutes(), 0, 0);
        const finalTimestamp = finalDateTime.getTime();

        if (modalMode === 'add') {
            await addTaskMutation({ baslik: taskTitle, bitisTarihi: finalTimestamp });
            showLocalToast("Plan eklendi.");
        } else {
            await updateTaskDetailsMutation({ id: selectedTaskId, baslik: taskTitle, bitisTarihi: finalTimestamp, durum: 'bekliyor' });
            showLocalToast("Görev güncellendi ve aktifleştirildi.");
        }
        setIsModalVisible(false);
    };

    const handleToggleCompleteSelection = (taskId: string) => {
        setSelectedForComplete(prev => prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]);
    };

    const executeMultiComplete = async () => {
        if (selectedForComplete.length === 0) return;
        for (const id of selectedForComplete) {
            await toggleTaskMutation({ id: id as any, tamamlandiMi: true });
        }
        await updateMonsterAngerMutation({ ofkeSeviyesi: Math.max(0, serverAnger - (selectedForComplete.length * 5)) });
        setIsMultiCompleteModalVisible(false);
        setSelectedForComplete([]);
        showLocalToast(`${selectedForComplete.length} görev arşivlendi!`);
    };

    const handleToggleDelaySelection = (taskId: string) => {
        setSelectedForDelay(prev => prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]);
    };

    const executeMultiDelay = async () => {
        if (selectedForDelay.length === 0) return;
        for (const id of selectedForDelay) {
            const gorev = serverTasks.find((t: any) => t._id === id);
            if (gorev) {
                await updateTaskDetailsMutation({ id:id as any, baslik: gorev.baslik, bitisTarihi: gorev.bitisTarihi, durum: 'ertelendi' });
            }
        }
        const nextAnger = Math.min(100, serverAnger + (selectedForDelay.length * 10));
        await updateMonsterAngerMutation({ ofkeSeviyesi: nextAnger });
        if (nextAnger >= 50) sendReverseMotivationNotification(nextAnger);
        setIsMultiDelayModalVisible(false);
        setSelectedForDelay([]);
        showLocalToast(`${selectedForDelay.length} görev ertelendi!`);
    };

    const confirmCompleteAll = () => {
        const kullanılabilir = serverTasks.filter((t: any) => !t.tamamlandiMi);
        if (kullanılabilir.length === 0) {
            showLocalToast("Sistemde tamamlanabilecek görev yok!");
            return;
        }
        setSelectedForComplete([]);
        setIsMultiCompleteModalVisible(true);
    };

    const confirmManualDelay = () => {
        const ertelenebilir = serverTasks.filter((t: any) => !t.tamamlandiMi && t.durum !== 'ertelendi');
        if (ertelenebilir.length === 0) {
            showLocalToast("Ertelenecek yeni bir görev yok!");
            return;
        }
        setSelectedForDelay([]);
        setIsMultiDelayModalVisible(true);
    };

    // YENİ GÜVENLİ FİLTRELER: HİÇBİR GÖREV GÖRÜNMEZ OLAMAZ!
    const activeTasks = serverTasks.filter((t: any) => !t.tamamlandiMi && t.durum !== 'ertelendi');
    const delayedTasks = serverTasks.filter((t: any) => !t.tamamlandiMi && t.durum === 'ertelendi');
    const uncompletedTasks = serverTasks.filter((t: any) => !t.tamamlandiMi);

    // GEÇMİŞ EKRANI
    if (currentScreen === 'history') {
        return (
            <SafeAreaView style={styles.container}>
                <Animated.View style={[styles.toast, { transform: [{ translateY: toastAnim }] }]}>
                    <Text style={styles.toastText}>{toastMessage}</Text>
                </Animated.View>
                <View style={styles.historyHeader}>
                    <Text style={styles.historyTitle}>Sorumluluk Arşivi ({serverPastTasks.length})</Text>
                </View>
                <ScrollView style={styles.historyListContainer} showsVerticalScrollIndicator={false}>
                    {serverPastTasks.length === 0 ? (
                        <Text style={styles.emptyText}>Henüz tamamlanmış bir kayıt bulunmuyor.</Text>
                    ) : (
                        [...serverPastTasks].reverse().map((item: any) => (
                            <TaskCard key={item._id} item={item} onToggle={()=>{}} onEdit={()=>{}} onDelete={handleDeletePast} isHistory={true} />
                        ))
                    )}
                </ScrollView>
                <View style={styles.bottomNav}>
                    <TouchableOpacity style={styles.navItem} onPress={() => setCurrentScreen('main')} hitSlop={{top: 15, bottom: 15, left: 15, right: 15}}>
                        <Ionicons name="home-outline" size={24} color={theme.colors.textMuted} />
                        <Text style={styles.navText}>Ana Ekran</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.navItem} hitSlop={{top: 15, bottom: 15, left: 15, right: 15}}>
                        <Ionicons name="archive" size={24} color="#00F2FE" />
                        <Text style={[styles.navText, {color: '#00F2FE'}]}>Geçmiş</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // ANA EKRAN
    return (
        <SafeAreaView style={styles.container}>
            <Animated.View style={[styles.toast, { transform: [{ translateY: toastAnim }] }]}>
                <Text style={styles.toastText}>{toastMessage}</Text>
            </Animated.View>

            <View style={styles.swiperWrapper}>
                <Swiper loop={false} showsPagination={true} activeDotColor="#00F2FE" dotColor={theme.colors.border}>
                    <View style={styles.slide}><MonsterArena angerLevel={serverAnger} /></View>
                    <View style={styles.slide}>
                        <View style={styles.statsCard}>
                            <Text style={styles.statsTitle}>Durum Raporu</Text>
                            <View style={styles.statRow}>
                                <Text style={styles.statLabel}>Bekleyen Planlar:</Text>
                                <Text style={[styles.statValue, {color: '#00F2FE'}]}>{activeTasks.length}</Text>
                            </View>
                            <View style={styles.statRow}>
                                <Text style={styles.statLabel}>Kritik Gecikenler:</Text>
                                <Text style={[styles.statValue, {color: '#FF416C'}]}>{delayedTasks.length}</Text>
                            </View>
                        </View>
                    </View>
                </Swiper>
            </View>

            <View style={styles.actionButtonsContainer}>
                <TouchableOpacity style={styles.actionButtonWrapper} onPress={confirmCompleteAll}>
                    <LinearGradient colors={['#10B981', '#059669']} style={styles.actionButton}>
                        <Ionicons name="checkmark-done" size={18} color="#FFF" />
                        <Text style={styles.actionButtonText}>Tamamla</Text>
                    </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButtonWrapper} onPress={confirmManualDelay}>
                    <LinearGradient colors={theme.colors.dangerGradient} style={styles.actionButton}>
                        <Ionicons name="thunderstorm" size={16} color="#FFF" />
                        <Text style={styles.actionButtonText}>Ertele/Geç</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>

            <View style={styles.listHeader}>
                <Text style={styles.listHeaderTitle}>Görev Merkezi</Text>
                <TouchableOpacity onPress={openAddModal}>
                    <LinearGradient colors={theme.colors.primaryGradient} style={styles.addIconCircle}>
                        <Ionicons name="add" size={24} color="#0F172A" />
                    </LinearGradient>
                </TouchableOpacity>
            </View>

            <SectionList
                sections={[
                    { title: 'Aksiyon Bekleyenler', data: activeTasks },
                    { title: 'Zamanı Geçen Patlamalar', data: delayedTasks }
                ].filter(s => s.data.length > 0)}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => <TaskCard item={item} onToggle={handleToggle} onEdit={openEditModal} onDelete={handleDelete} />}
                renderSectionHeader={({ section: { title } }) => <Text style={styles.sectionTitle}>{title}</Text>}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={<Text style={styles.emptyText}>Aktif sorumluluk kalmadı!</Text>}
            />

            {/* GÖREV EKLEME/DÜZENLEME MODALI */}
            <Modal visible={isModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>{modalMode === 'add' ? 'Yeni Sorumluluk' : 'Revize Et'}</Text>
                        <TextInput style={styles.modalInput} value={taskTitle} onChangeText={setTaskTitle} placeholder="Görev adı" placeholderTextColor={theme.colors.textMuted} />
                        <View style={styles.modalPickerRow}>
                            <TouchableOpacity style={styles.modalPickerButton} onPress={() => setShowDatePicker(true)}>
                                <Ionicons name="calendar" size={18} color="#00F2FE" />
                                <Text style={styles.modalPickerText}>{taskDate.toLocaleDateString('tr-TR')}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.modalPickerButton} onPress={() => setShowTimePicker(true)}>
                                <Ionicons name="time" size={18} color="#00F2FE" />
                                <Text style={styles.modalPickerText}>{taskTime.toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'})}</Text>
                            </TouchableOpacity>
                        </View>
                        {showDatePicker && <DateTimePicker value={taskDate} mode="date" display="default" onChange={handleDateChange} />}
                        {showTimePicker && <DateTimePicker value={taskTime} mode="time" display="default" onChange={handleTimeChange} />}
                        <View style={styles.modalActionRow}>
                            <TouchableOpacity style={[styles.modalBtn, {backgroundColor: '#334155'}]} onPress={() => setIsModalVisible(false)}><Text style={styles.modalBtnText}>Vazgeç</Text></TouchableOpacity>
                            <TouchableOpacity style={[styles.modalBtn, {backgroundColor: '#00F2FE'}]} onPress={handleSaveForm}><Text style={[styles.modalBtnText, {color: '#0F172A'}]}>Kaydet</Text></TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* TOPLU TAMAMLA MODALI */}
            <Modal visible={isMultiCompleteModalVisible} animationType="fade" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={[styles.modalTitle, {color: '#10B981'}]}>Hangilerini Tamamladın?</Text>
                        <ScrollView style={{maxHeight: 250, width: '100%'}}>
                            {uncompletedTasks.map((task: any) => (
                                <TouchableOpacity key={task._id} style={styles.multiSelectItem} onPress={() => handleToggleCompleteSelection(task._id)}>
                                    <Ionicons name={selectedForComplete.includes(task._id) ? "checkmark-circle" : "ellipse-outline"} size={26} color={selectedForComplete.includes(task._id) ? "#10B981" : theme.colors.textMuted} />
                                    <Text style={styles.multiSelectText}>{task.baslik || "Eski Görev"}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                        <View style={styles.modalActionRow}>
                            <TouchableOpacity style={[styles.modalBtn, {backgroundColor: '#334155'}]} onPress={() => setIsMultiCompleteModalVisible(false)}><Text style={styles.modalBtnText}>İptal</Text></TouchableOpacity>
                            <TouchableOpacity style={[styles.modalBtn, {backgroundColor: '#10B981'}]} onPress={executeMultiComplete}><Text style={styles.modalBtnText}>Seçilenleri Bitir</Text></TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* TOPLU ERTELEME MODALI */}
            <Modal visible={isMultiDelayModalVisible} animationType="fade" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={[styles.modalTitle, {color: '#FF416C'}]}>Hangilerini Erteliyorsun?</Text>
                        <ScrollView style={{maxHeight: 250, width: '100%'}}>
                            {uncompletedTasks.filter((t:any) => t.durum !== 'ertelendi').map((task: any) => (
                                <TouchableOpacity key={task._id} style={styles.multiSelectItem} onPress={() => handleToggleDelaySelection(task._id)}>
                                    <Ionicons name={selectedForDelay.includes(task._id) ? "close-circle" : "ellipse-outline"} size={26} color={selectedForDelay.includes(task._id) ? "#FF416C" : theme.colors.textMuted} />
                                    <Text style={styles.multiSelectText}>{task.baslik || "Eski Görev"}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                        <View style={styles.modalActionRow}>
                            <TouchableOpacity style={[styles.modalBtn, {backgroundColor: '#334155'}]} onPress={() => setIsMultiDelayModalVisible(false)}><Text style={styles.modalBtnText}>İptal</Text></TouchableOpacity>
                            <TouchableOpacity style={[styles.modalBtn, {backgroundColor: '#FF416C'}]} onPress={executeMultiDelay}><Text style={styles.modalBtnText}>Seçilenleri Ertele</Text></TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* NAVİGASYON BARI */}
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem} hitSlop={{top: 15, bottom: 15, left: 15, right: 15}}>
                    <Ionicons name="home" size={24} color="#00F2FE" />
                    <Text style={[styles.navText, {color: '#00F2FE'}]}>Ana Ekran</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem} onPress={() => setCurrentScreen('history')} hitSlop={{top: 15, bottom: 15, left: 15, right: 15}}>
                    <Ionicons name="archive-outline" size={24} color={theme.colors.textMuted} />
                    <Text style={styles.navText}>Geçmiş</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

export default function App() {
    return (
        <ConvexProvider client={convex}>
            <MainAppScreen />
        </ConvexProvider>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background, alignItems: 'center' },
    swiperWrapper: { height: width * 0.75, width: '100%', marginTop: 10 },
    slide: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    statsCard: { width: '85%', backgroundColor: theme.colors.cardBackground, borderRadius: 20, padding: 24, borderWidth: 1, borderColor: theme.colors.border },
    statsTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text, marginBottom: 15 },
    statRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 8 },
    statLabel: { color: theme.colors.textMuted, fontSize: 14 },
    statValue: { fontSize: 16, fontWeight: 'bold' },
    actionButtonsContainer: { flexDirection: 'row', width: '90%', marginVertical: 15 },
    actionButtonWrapper: { flex: 1, marginHorizontal: 6, borderRadius: 12, overflow: 'hidden' },
    actionButton: { flexDirection: 'row', paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
    actionButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 14, marginLeft: 6 },
    listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '90%', marginVertical: 12 },
    listHeaderTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.text, letterSpacing: 0.5 },
    addIconCircle: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', elevation: 4 },
    listContainer: { width: width * 0.9, paddingBottom: 110 },
    sectionTitle: { fontSize: 13, fontWeight: '700', color: theme.colors.textMuted, marginTop: 15, marginBottom: 8, letterSpacing: 1, textTransform: 'uppercase' },
    emptyText: { color: theme.colors.textMuted, textAlign: 'center', marginTop: 40, fontStyle: 'italic', fontSize: 13 },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.85)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { width: '85%', backgroundColor: theme.colors.cardBackground, borderRadius: 24, padding: 24, borderWidth: 1, borderColor: theme.colors.border },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text, marginBottom: 20, textAlign: 'center' },
    modalInput: { backgroundColor: theme.colors.background, color: theme.colors.text, borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 15, borderWidth: 1, borderColor: theme.colors.border },
    modalPickerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    modalPickerButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.background, padding: 12, borderRadius: 12, width: '48%', borderWidth: 1, borderColor: theme.colors.border },
    modalPickerText: { color: theme.colors.text, marginLeft: 8, fontSize: 13, fontWeight: '600' },
    modalActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
    modalBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginHorizontal: 5 },
    modalBtnText: { color: '#FFF', fontWeight: 'bold' },
    multiSelectItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.background, padding: 16, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: theme.colors.border },
    multiSelectText: { color: theme.colors.text, fontSize: 15, fontWeight: '600', marginLeft: 12, flex: 1 },

    bottomNav: { position: 'absolute', bottom: 0, width: '100%', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: theme.colors.cardBackground, borderTopWidth: 1, borderTopColor: theme.colors.border, height: 70 },
    navItem: { flex: 1, height: '100%', justifyContent: 'center', alignItems: 'center' },
    navText: { color: theme.colors.textMuted, fontSize: 12, fontWeight: '600', marginTop: 4 },

    historyHeader: { width: '100%', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 20, backgroundColor: theme.colors.cardBackground, borderBottomWidth: 1, borderBottomColor: theme.colors.border, alignItems: 'center' },
    historyTitle: { fontSize: 22, fontWeight: 'bold', color: theme.colors.text },
    historyListContainer: { width: '100%', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 100 },

    toast: { position: 'absolute', top: 40, left: 24, right: 24, backgroundColor: theme.colors.cardBackground, padding: 15, borderRadius: 14, zIndex: 9999, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#00F2FE', elevation: 8 },
    toastText: { color: '#FFF', fontWeight: '600', textAlign: 'center', fontSize: 13 }
});