import AppKit
import Foundation

// Renders the UncensoredResources Reddit banner in the site's own visual language.
// Usage: swift banner.swift <width> <height> <out.png>

let args = CommandLine.arguments
let W = args.count > 1 ? Int(args[1]) ?? 1920 : 1920
let H = args.count > 2 ? Int(args[2]) ?? 384 : 384
let out = args.count > 3 ? args[3] : "banner.png"

let bg    = NSColor(srgbRed: 0.043, green: 0.055, blue: 0.078, alpha: 1)
let ink   = NSColor(srgbRed: 0.933, green: 0.949, blue: 0.976, alpha: 1)
let mute  = NSColor(srgbRed: 0.604, green: 0.639, blue: 0.710, alpha: 1)
let cream = NSColor(srgbRed: 0.953, green: 0.949, blue: 0.929, alpha: 1)
let acc   = NSColor(srgbRed: 0.169, green: 0.255, blue: 1.0,   alpha: 1)

let img = NSImage(size: NSSize(width: W, height: H))
img.lockFocus()
guard let ctx = NSGraphicsContext.current?.cgContext else { exit(1) }
let w = CGFloat(W), h = CGFloat(H)

// background
bg.setFill()
NSRect(x: 0, y: 0, width: w, height: h).fill()

// soft accent glow
let glowR: CGFloat = 700
let glowC = CGPoint(x: w * 0.10, y: h * 0.85)
if let grad = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(),
                         colors: [acc.withAlphaComponent(0.06).cgColor,
                                  acc.withAlphaComponent(0.0).cgColor] as CFArray,
                         locations: [0, 1]) {
    ctx.drawRadialGradient(grad, startCenter: glowC, startRadius: 0,
                           endCenter: glowC, endRadius: glowR, options: [])
}

// dot grid, fading to the right
let step: CGFloat = 22
var gy: CGFloat = 11
while gy < h {
    var gx: CGFloat = 11
    while gx < w {
        let fade = max(0, 1 - (gx / w) * 1.3)
        NSColor.white.withAlphaComponent(0.05 * fade).setFill()
        NSRect(x: gx, y: gy, width: 1.3, height: 1.3).fill()
        gx += step
    }
    gy += step
}

// logo, same geometry as assets/logo.svg
let logoSize: CGFloat = min(h * 0.44, 132)
let logoX: CGFloat = max(150, w * 0.095)
let logoY = (h - logoSize) / 2

ctx.saveGState()
ctx.translateBy(x: logoX, y: logoY + logoSize)
ctx.scaleBy(x: logoSize / 64, y: -logoSize / 64)
NSColor(srgbRed: 0.063, green: 0.075, blue: 0.102, alpha: 1).setFill()
NSBezierPath(roundedRect: NSRect(x: 0, y: 0, width: 64, height: 64),
             xRadius: 16, yRadius: 16).fill()
cream.setFill()
ctx.saveGState()
ctx.translateBy(x: 32, y: 32)
ctx.rotate(by: -28 * .pi / 180)
NSRect(x: -6.5, y: -24, width: 13, height: 48).fill()
ctx.restoreGState()
acc.setFill()
NSRect(x: 13, y: 27, width: 38, height: 10).fill()
ctx.restoreGState()

// wordmark
let textX = logoX + logoSize + max(38, logoSize * 0.5)

let kicker = NSAttributedString(string: "OPEN SOURCE  ·  FREE  ·  NO SIGN-UP", attributes: [
    .font: NSFont.monospacedSystemFont(ofSize: max(10, h * 0.040), weight: .medium),
    .foregroundColor: mute,
    .kern: 2.2,
])
let mark = NSMutableAttributedString(string: "Uncensored", attributes: [
    .font: NSFont.systemFont(ofSize: h * 0.19, weight: .light),
    .foregroundColor: ink,
    .kern: -1.8,
])
mark.append(NSAttributedString(string: "Resources", attributes: [
    .font: NSFont.systemFont(ofSize: h * 0.19, weight: .bold),
    .foregroundColor: ink,
    .kern: -1.8,
]))
let tagline = NSAttributedString(string: "Free AI tools, explained straight.", attributes: [
    .font: NSFont.systemFont(ofSize: h * 0.070, weight: .regular),
    .foregroundColor: mute,
])

let ks = kicker.size(), ms = mark.size(), ts = tagline.size()
let gapK: CGFloat = h * 0.05, gapT: CGFloat = h * 0.045
let blockH = ks.height + gapK + ms.height + gapT + ts.height

var ty = (h + blockH) / 2 - ks.height
kicker.draw(at: NSPoint(x: textX, y: ty))
ty -= (gapK + ms.height)
mark.draw(at: NSPoint(x: textX, y: ty))
ty -= (gapT + ts.height)
tagline.draw(at: NSPoint(x: textX, y: ty))

acc.setFill()
NSRect(x: textX, y: ty - h * 0.05, width: min(ms.width * 0.26, 200), height: 3).fill()

img.unlockFocus()

guard let tiff = img.tiffRepresentation,
      let rep = NSBitmapImageRep(data: tiff),
      let png = rep.representation(using: .png, properties: [:]) else { exit(1) }
try png.write(to: URL(fileURLWithPath: out))
print("wrote \(out)  \(W)x\(H)")
