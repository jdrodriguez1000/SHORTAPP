import { describe, expect, it } from "vitest";
import { normalizeLongUrl } from "./normalize-long-url";

describe("P-8: normalizeLongUrl (C-015, plan §5.1.2)", () => {
  it.each([
    ["TC-024: an already normal address stays the same", "https://ejemplo.com/a", "https://ejemplo.com/a"],
    ["TC-025: scheme and domain go to lowercase", "HTTPS://EJEMPLO.COM/a", "https://ejemplo.com/a"],
    ["TC-025: only the scheme in uppercase", "HTTPS://ejemplo.com/a", "https://ejemplo.com/a"],
    ["TC-025: only the domain with uppercase", "https://Ejemplo.COM/a", "https://ejemplo.com/a"],
    ["TC-026: one trailing slash of the path is removed", "https://ejemplo.com/a/", "https://ejemplo.com/a"],
    ["TC-028: the root slash is removed", "https://ejemplo.com/", "https://ejemplo.com"],
    ["TC-028: an address without path stays the same", "https://ejemplo.com", "https://ejemplo.com"],
    ["TC-050: the slash before the parameters is removed", "https://ejemplo.com/a/?x=1", "https://ejemplo.com/a?x=1"],
    ["TC-050: the slash before the fragment is removed", "https://ejemplo.com/a/#uno", "https://ejemplo.com/a#uno"],
    ["TC-050: the root slash before the parameters is removed", "https://ejemplo.com/?x=1", "https://ejemplo.com?x=1"],
    ["P-8: only one trailing slash is removed", "https://ejemplo.com/a//", "https://ejemplo.com/a/"],
    ["P-8: a slash inside the parameters is not touched", "https://ejemplo.com/a?x=1/", "https://ejemplo.com/a?x=1/"],
    ["P-8: the port is part of the domain and goes to lowercase with it", "HTTP://EJEMPLO.COM:8080/a", "http://ejemplo.com:8080/a"],
  ])("%s", (_name, longUrl, expected) => {
    expect(normalizeLongUrl(longUrl)).toBe(expected);
  });

  it.each([
    ["R1-1: extra slashes after the scheme are read like the browser", "https:///ejemplo.com/a", "https://ejemplo.com/a"],
    ["R1-1: extra slashes and uppercase domain", "https:///EJEMPLO.COM/a", "https://ejemplo.com/a"],
    ["R1-1: a backslash is a slash", "https://ejemplo.com\\a", "https://ejemplo.com/a"],
    ["R1-1: an encoded dot in the domain is a dot", "https://ejemplo%2Ecom/a", "https://ejemplo.com/a"],
    ["R1-1: the default port disappears", "https://ejemplo.com:443/a", "https://ejemplo.com/a"],
  ])("%s", (_name, longUrl, expected) => {
    expect(normalizeLongUrl(longUrl)).toBe(expected);
  });

  it.each([
    ["R2-1: a letter with a tilde stays as written", "https://ejemplo.com/ñ", "https://ejemplo.com/ñ"],
    ["R2-1: the encoded form is returned as the letter", "https://ejemplo.com/%C3%B1", "https://ejemplo.com/ñ"],
    ["R2-1: tildes in the path, the parameters and the fragment", "https://ejemplo.com/ñ?q=ñ#ñ", "https://ejemplo.com/ñ?q=ñ#ñ"],
    ["R2-1: an encoded slash is not decoded", "https://ejemplo.com/a%2Fb", "https://ejemplo.com/a%2Fb"],
    ["R2-1: a malformed percent stays as new URL returns it", "https://ejemplo.com/a%E0%A4%A", "https://ejemplo.com/a%E0%A4%A"],
    ["R2-1: an encoded percent is decoded (accepted effect)", "https://ejemplo.com/%2541", "https://ejemplo.com/%41"],
  ])("%s", (_name, longUrl, expected) => {
    expect(normalizeLongUrl(longUrl)).toBe(expected);
  });

  it("R2-3: the user and the password are kept, and only the domain goes to lowercase", () => {
    expect(normalizeLongUrl("https://ana:x@Ejemplo.com/a")).toBe("https://ana:x@ejemplo.com/a");
  });

  it("R2-1: 400 letters with tilde keep their length (420 characters in total)", () => {
    const longUrl = `https://ejemplo.com/${"ñ".repeat(400)}`;

    expect(normalizeLongUrl(longUrl)).toBe(longUrl);
  });

  it.each([
    ["TC-029: http and https stay different", "http://ejemplo.com/a", "http://ejemplo.com/a"],
    ["TC-030: www. is kept", "HTTPS://WWW.EJEMPLO.COM/a", "https://www.ejemplo.com/a"],
    ["TC-031: the path keeps its uppercase", "HTTPS://EJEMPLO.COM/A", "https://ejemplo.com/A"],
    ["TC-032: the parameters keep their uppercase", "https://ejemplo.com/a?X=1", "https://ejemplo.com/a?X=1"],
    ["TC-033: the fragment keeps its uppercase", "https://ejemplo.com/a#Uno", "https://ejemplo.com/a#Uno"],
  ])("%s", (_name, longUrl, expected) => {
    expect(normalizeLongUrl(longUrl)).toBe(expected);
  });
});
