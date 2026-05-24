// components/TaskCard.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../utils/theme';

interface Task {
    _id: string;
    baslik: string;
    tamamlandiMi: boolean;
    bitisTarihi: number;
    durum: string;
}

interface TaskCardProps {
    item: Task;
    onToggle: (id: string, currentStatus: boolean) => void;
    onEdit: (task: Task) => void;
    onDelete: (id: string) => void;
    isHistory?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({ item, onToggle, onEdit, onDelete, isHistory = false }) => {
    let iconName: keyof typeof Ionicons.glyphMap = "ellipse-outline";
    let iconColor = "#00F2FE";

    // EĞER TAMAMLANDIYSA YEŞİL TİK
    if (item.tamamlandiMi) {
        iconName = "checkmark-circle";
        iconColor = "#10B981";
    }
    // EĞER ERTELENDİYSE (MANUEL VEYA OTOMATİK) KIRMIZI X
    else if (item.durum === 'ertelendi') {
        iconName = "close-circle";
        iconColor = "#FF416C";
    }

    return (
        <View style={[styles.taskCard, item.tamamlandiMi && styles.taskCardCompleted]}>
            <TouchableOpacity
                style={styles.checkArea}
                onPress={() => onToggle(item._id, item.tamamlandiMi)}
                disabled={isHistory || item.tamamlandiMi}
            >
                <Ionicons name={iconName} size={26} color={iconColor} />
                <Text style={[
                    styles.taskTitle,
                    item.tamamlandiMi && styles.taskCompletedTitle,
                    item.durum === 'ertelendi' && !item.tamamlandiMi && { color: '#FF416C' } // Metni de kırmızı yapar
                ]}>
                    {item.baslik}
                </Text>
            </TouchableOpacity>

            <View style={styles.actionButtons}>
                {!isHistory && !item.tamamlandiMi && (
                    <TouchableOpacity style={styles.iconBtn} onPress={() => onEdit(item)}>
                        <Ionicons name="create-outline" size={22} color={theme.colors.textMuted} />
                    </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.iconBtn} onPress={() => onDelete(item._id)}>
                    <Ionicons name="trash-outline" size={22} color="#FF416C" />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    taskCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.cardBackground, padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: theme.colors.border },
    taskCardCompleted: { opacity: 0.5 },
    checkArea: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    taskTitle: { marginLeft: 12, fontSize: 15, color: theme.colors.text, fontWeight: '600', paddingRight: 10, flex: 1 },
    taskCompletedTitle: { textDecorationLine: 'line-through', color: theme.colors.textMuted },
    actionButtons: { flexDirection: 'row', alignItems: 'center' },
    iconBtn: { padding: 6, marginLeft: 4 },
});