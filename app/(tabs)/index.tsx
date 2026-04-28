import { Camera } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { useState } from 'react';
import { Alert, Button, Image, StyleSheet, Text, View } from 'react-native';

export default function Index() {
  const [image, setImage] = useState<string | null>(null);

  const openCamera = async () => {
    const permission = await Camera.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Denied', 'Camera permission is required!');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const openGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Denied', 'Gallery permission is required!');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // ✅ Fungsi SAVE IMAGE menggunakan expo-file-system & expo-media-library
  const saveImage = async () => {
    if (!image) {
      Alert.alert('No Image', 'Please select or capture an image first!');
      return;
    }

    // 1️⃣ Minta izin akses media library
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Media library permission is required to save images!');
      return;
    }

    try {
      // 2️⃣ Tentukan path tujuan di direktori dokumen aplikasi
      const filename = `saved_image_${Date.now()}.jpg`;
      const destPath = FileSystem.documentDirectory + filename;

      // 3️⃣ Salin file dari URI sumber ke path tujuan menggunakan expo-file-system
      await FileSystem.copyAsync({
        from: image,
        to: destPath,
      });

      // 4️⃣ Verifikasi file berhasil disalin
      const fileInfo = await FileSystem.getInfoAsync(destPath);
      if (!fileInfo.exists) {
        Alert.alert('Error', 'File copy failed. Please try again.');
        return;
      }

      // 5️⃣ Simpan file dari path tujuan ke galeri perangkat
      const asset = await MediaLibrary.createAssetAsync(destPath);

      // 6️⃣ (Opsional) Buat album khusus bernama "MyApp"
      const album = await MediaLibrary.getAlbumAsync('MyApp');
      if (album === null) {
        await MediaLibrary.createAlbumAsync('MyApp', asset, false);
      } else {
        await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
      }

      Alert.alert(
        'Success! ✅',
        `Image saved to gallery!\nAlbum: MyApp\nFile: ${filename}`
      );
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', 'Failed to save image. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Name - NIM</Text>

      <View style={styles.button}>
        <Button title="OPEN CAMERA" onPress={openCamera} />
      </View>

      <View style={styles.button}>
        <Button title="OPEN GALLERY" onPress={openGallery} />
      </View>

      {/* ✅ Tombol SAVE IMAGE hanya aktif jika ada gambar */}
      <View style={styles.button}>
        <Button
          title="SAVE IMAGE"
          onPress={saveImage}
          color={image ? '#28a745' : '#aaa'}
          disabled={!image}
        />
      </View>

      {image && (
        <Image source={{ uri: image }} style={styles.image} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    marginBottom: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
  button: {
    marginVertical: 5,
    width: 150,
  },
  image: {
    width: 250,
    height: 200,
    marginTop: 20,
    borderRadius: 8,
  },
});