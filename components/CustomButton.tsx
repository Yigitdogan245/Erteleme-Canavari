import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/utils/theme';

interface CustomButtonProps {
    title: string;
    onPress: () => void;
    colorStart?: string;
    colorEnd?: string;
}

export default function CustomButton({
                                         title,
                                         onPress,
                                         colorStart = theme.colors.primary,
                                         colorEnd = theme.colors.primaryDark,
                                     }: CustomButtonProps) {
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.container}>
            <LinearGradient
                colors={[colorStart, colorEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.button}
            >
                <Text style={styles.text}>{title}</Text>
            </LinearGradient>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: { width: '100%', marginVertical: 10, borderRadius: 8, overflow: 'hidden' },
    button: { paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
    text: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});