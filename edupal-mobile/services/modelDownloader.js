import * as FileSystem from 'expo-file-system';
import * as SQLite from 'expo-sqlite';

class ModelDownloader {
  constructor() {
    this.modelFileName = 'gemma-3n-E4B-it-Q4_K_M.gguf';
    this.modelUrl = 'https://your-server.com/models/gemma-3n-E4B-it-Q4_K_M.gguf'; // Replace with your actual URL
    this.appDir = FileSystem.documentDirectory;
    this.modelPath = `${this.appDir}${this.modelFileName}`;
  }

  // Check if model exists locally
  async checkModelExists() {
    try {
      const modelInfo = await FileSystem.getInfoAsync(this.modelPath);
      return modelInfo.exists;
    } catch (error) {
      console.error('Error checking model existence:', error);
      return false;
    }
  }

  // Get model file size
  async getModelSize() {
    try {
      const modelInfo = await FileSystem.getInfoAsync(this.modelPath);
      return modelInfo.size || 0;
    } catch (error) {
      console.error('Error getting model size:', error);
      return 0;
    }
  }

  // Download model from server
  async downloadModel(onProgress) {
    try {
      console.log('Starting model download...');
      
      const downloadResumable = FileSystem.createDownloadResumable(
        this.modelUrl,
        this.modelPath,
        {},
        (downloadProgress) => {
          const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
          if (onProgress) {
            onProgress(progress);
          }
        }
      );

      const { uri } = await downloadResumable.downloadAsync();
      console.log('Model downloaded successfully to:', uri);
      return uri;
    } catch (error) {
      console.error('Error downloading model:', error);
      throw error;
    }
  }

  // Resume interrupted download
  async resumeDownload(onProgress) {
    try {
      const downloadResumable = FileSystem.createDownloadResumable(
        this.modelUrl,
        this.modelPath
      );

      const { uri } = await downloadResumable.resumeAsync();
      console.log('Model download resumed successfully to:', uri);
      return uri;
    } catch (error) {
      console.error('Error resuming download:', error);
      throw error;
    }
  }

  // Delete model file
  async deleteModel() {
    try {
      const modelExists = await this.checkModelExists();
      if (modelExists) {
        await FileSystem.deleteAsync(this.modelPath);
        console.log('Model deleted successfully');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting model:', error);
      throw error;
    }
  }

  // Get available storage space
  async getAvailableStorage() {
    try {
      const storageInfo = await FileSystem.getInfoAsync(this.appDir);
      // This is a rough estimate - in a real app you'd use a more accurate method
      return storageInfo.size || 0;
    } catch (error) {
      console.error('Error getting storage info:', error);
      return 0;
    }
  }

  // Check if device has enough storage for model
  async hasEnoughStorage() {
    try {
      const availableStorage = await this.getAvailableStorage();
      const requiredStorage = 5 * 1024 * 1024 * 1024; // 5GB estimate
      return availableStorage > requiredStorage;
    } catch (error) {
      console.error('Error checking storage:', error);
      return false;
    }
  }

  // Validate downloaded model file
  async validateModel() {
    try {
      const modelExists = await this.checkModelExists();
      if (!modelExists) {
        return false;
      }

      const modelSize = await this.getModelSize();
      const minSize = 4 * 1024 * 1024 * 1024; // 4GB minimum
      
      if (modelSize < minSize) {
        console.warn('Model file seems too small, may be corrupted');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error validating model:', error);
      return false;
    }
  }

  // Copy model from assets (if bundled with app)
  async copyFromAssets() {
    try {
      const assetUri = FileSystem.documentDirectory + 'assets/' + this.modelFileName;
      const assetInfo = await FileSystem.getInfoAsync(assetUri);
      
      if (assetInfo.exists) {
        await FileSystem.copyAsync({
          from: assetUri,
          to: this.modelPath
        });
        console.log('Model copied from assets successfully');
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error copying from assets:', error);
      return false;
    }
  }
}

export default new ModelDownloader(); 