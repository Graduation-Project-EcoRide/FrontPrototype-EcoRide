// `expo-file-system` is a native Expo module; the live tests run in Node and never read a phone's files
// (they send their own Blob), so the module is replaced by this stub.
class File {
  constructor(uri) {
    this.uri = uri;
  }
}

module.exports = { File };
