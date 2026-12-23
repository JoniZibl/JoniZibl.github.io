
// ---- LoopJam: wird vom Workflow an AppDelegate.swift angehängt ----
import AVFoundation
import UniformTypeIdentifiers

/// Meldet das eigene Plugin an und schützt die Ränder, damit Tippen am Bildschirmrand nicht sofort die Home-Geste auslöst.
class LoopViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(SaveFilePlugin())
    }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
}

/// Speichert eine in der App erzeugte Datei (WAV, ZIP, MIDI) über den Dateien-Dialog.
/// Gleiche Aufrufe wie SaveFilePlugin.java: begin, append (base64-Stücke), save.
@objc(SaveFilePlugin)
class SaveFilePlugin: CAPPlugin, CAPBridgedPlugin, UIDocumentPickerDelegate {
    let identifier = "SaveFilePlugin"
    let jsName = "SaveFile"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "begin", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "append", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise)
    ]
    private var openCall: CAPPluginCall?
    private let dir = FileManager.default.temporaryDirectory.appendingPathComponent("export", isDirectory: true)
    private var tmp: URL { dir.appendingPathComponent("export.tmp") }

    @objc func begin(_ call: CAPPluginCall) {
        do {
            try? FileManager.default.removeItem(at: dir)
            try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
            try Data().write(to: tmp)
            call.resolve()
        } catch {
            call.reject("Zwischenspeicher nicht beschreibbar", nil, error)
        }
    }

    @objc func append(_ call: CAPPluginCall) {
        guard let text = call.getString("data"), let data = Data(base64Encoded: text) else {
            call.reject("Keine Daten")
            return
        }
        do {
            let handle = try FileHandle(forWritingTo: tmp)
            defer { try? handle.close() }
            try handle.seekToEnd()
            try handle.write(contentsOf: data)
            call.resolve()
        } catch {
            call.reject("Zwischenspeichern fehlgeschlagen", nil, error)
        }
    }

    @objc func save(_ call: CAPPluginCall) {
        let name = (call.getString("name") ?? "Loopaloo").replacingOccurrences(of: "/", with: "-")
        let file = dir.appendingPathComponent(name)
        DispatchQueue.main.async {
            guard self.openCall == nil, let host = self.bridge?.viewController else {
                call.reject("Speichern-Dialog nicht verfügbar")
                return
            }
            do {
                try? FileManager.default.removeItem(at: file)
                try FileManager.default.moveItem(at: self.tmp, to: file)
            } catch {
                call.reject("Speichern fehlgeschlagen", nil, error)
                return
            }
            self.openCall = call
            let picker = UIDocumentPickerViewController(forExporting: [file], asCopy: true)
            picker.delegate = self
            picker.isModalInPresentation = true
            host.present(picker, animated: true)
        }
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) { finish(true) }
    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) { finish(false) }

    private func finish(_ saved: Bool) {
        openCall?.resolve(["saved": saved])
        openCall = nil
        try? FileManager.default.removeItem(at: dir)
    }
}
