import React from 'react';
import { View, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@/utils/theme';

interface CustomInputProps extends TextInputProps {
    iconName: keyof typeof Ionicons.glyphMap;
}

export default function CustomInput({ iconName, ...props }: CustomInputProps) {
    return (
        <View style={styles.container}>
            <Ionicons name={iconName} size={20} color={theme.colors.placeholder} style={styles.icon} />
            <TextInput
                style={styles.input}
                placeholderTextColor={theme.colors.placeholder}
                {...props}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row', alignItems: 'center', width: '100%', height: 50,
        borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8,
        paddingHorizontal: 10, marginVertical: 10, backgroundColor: '#FAFAFA',
    },
    icon: { marginRight: 10 },
    input: { flex: 1, fontSize: 16, color: theme.colors.text },
});