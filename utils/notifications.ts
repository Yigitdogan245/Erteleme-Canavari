// utils/notifications.ts
import * as Notifications from 'expo-notifications';

// TypeScript'in kızmasını engellemek için dönüş tipini esnetiyoruz
Notifications.setNotificationHandler({
    handleNotification: async () => {
        return {
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
        } as any;
    },
});

// Kullanıcıdan bildirim izni isteme
export async function requestNotificationPermissions() {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== 'granted') {
        console.log('Bildirim izni alınamadı!');
        return false;
    }
    return true;
}

// Ters Motivasyon Bildirimi Gönderme
export async function sendReverseMotivationNotification(angerLevel: number) {
    // Canavarın laf sokacağı rastgele mesajlar
    const messages = [
        "Yine mi erteledin? Harika, canavar sayende çıldırmak üzere! 🔥",
        "Tebrikler, işleri biriktirmekte üstüne yok! Devam et böyle...",
        "Sürekli erteleyerek nereye varacağını sanıyorsun? Kalk ve şu işleri bitir! 😡",
        "Canavar diyor ki: 'Ben bile senin kadar tembel değilim!'",
        `Öfke seviyesi %${angerLevel} oldu! Her şeyi yakmama çok az kaldı!`
    ];

    const randomMessage = messages[Math.floor(Math.random() * messages.length)];

    await Notifications.scheduleNotificationAsync({
        content: {
            title: "Erteleme Canavarı Çıldırıyor! 🐾",
            body: randomMessage,
            sound: true,
        },
        trigger: null, // null verdiğimizde bildirimi anında gönderir
    });
}