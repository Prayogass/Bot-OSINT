import { Injectable } from '@nestjs/common';
import parsePhoneNumber from 'libphonenumber-js';
import axios from 'axios';
import { exec } from 'child_process';
import { promisify } from 'util';
// @ts-ignore
import whoiser from 'whoiser';

const execPromise = promisify(exec);

@Injectable()
export class OsintService {
  
// Fitur 1: ULTIMATE Telecom Forensic & Threat Intel
  async analyzeNumber(phoneNumber: string): Promise<string> {
    try {
      const parsePhoneNumberLib = require('libphonenumber-js/max');
      const parsePhoneNumber = parsePhoneNumberLib.parsePhoneNumberFromString || parsePhoneNumberLib.default;
      
      const parsed = parsePhoneNumber(phoneNumber);
      if (!parsed || !parsed.isValid()) {
        return '❌ Nomor tidak valid. Pastikan pakai kode negara (contoh: +628123...)';
      }

      const numClean = parsed.number.replace(/\D/g, ''); 
      const e164Format = parsed.format('E.164');
      const rfc3966Format = parsed.getURI();
      const lineType = parsed.getType() || 'UNKNOWN';
      const intlFormat = parsed.formatInternational();

      let provider = 'Tidak Diketahui / Luar Negeri';
      let mcc = 'Unknown'; 
      let mnc = 'Unknown';
      let networkType = 'Unknown'; 
      let routingArea = 'Unknown';
      let riskLevel = 'LOW';

      // Deteksi Risiko
      if (lineType === 'VOIP' || lineType === 'TOLL_FREE' || lineType === 'UAN') {
          riskLevel = 'HIGH 🔴 (Indikasi Nomor Virtual/Scam)';
      } else if (lineType === 'MOBILE') {
          riskLevel = 'NORMAL 🟢 (Nomor Seluler Standar)';
      }

      // Mulai Blok Khusus Nomor Indonesia (+62)
      if (numClean.startsWith('62')) {
        mcc = '510'; 
        networkType = 'GSM / LTE / 5G';
        const prefix3 = numClean.substring(2, 5); 
        const prefix4 = numClean.substring(2, 6); 
        routingArea = `Prefix-Block [${prefix4}]`;

        if (['811','812','813','821','822','823','851','852','853'].includes(prefix3)) {
            provider = 'Telkomsel'; 
            mnc = '10';
        } else if (['814','815','816','855','856','857','858'].includes(prefix3)) {
            provider = 'Indosat Ooredoo'; 
            mnc = '01 / 21';
        } else if (['817','818','819','859','877','878'].includes(prefix3)) {
            provider = 'XL Axiata'; 
            mnc = '11';
        } else if (['895','896','897','898','899'].includes(prefix3)) {
            provider = 'Tri (Hutchison)'; 
            mnc = '89';
        } else if (['881','882','883','884','885','886','887','888','889'].includes(prefix3)) {
            provider = 'Smartfren'; 
            mnc = '09';
        }
      } // <--- INI KURUNG PENUTUP YANG HILANG TADI!

      // Generate App Footprint Links
      const linkWA = `https://wa.me/${numClean}`;
      const linkTG = `https://t.me/+${numClean}`;
      const linkViber = `viber://chat?number=%2B${numClean}`;
      
      // Generate Advanced Dorking
      const dorkPastebin = encodeURI(`https://www.google.com/search?q=site:pastebin.com "${intlFormat}" OR "${numClean}"`);
      const dorkPdf = encodeURI(`https://www.google.com/search?q=ext:pdf OR ext:txt "${intlFormat}" OR "${numClean}"`);

      return `
📡 **ULTIMATE TELECOM FORENSIC REPORT**
====================================
[+] MSISDN TARGET : ${numClean}
[+] E.164 FORMAT  : ${e164Format}
[+] RFC3966 URI   : ${rfc3966Format}
[+] COUNTRY CODE  : ${parsed.country} (+${parsed.countryCallingCode})

⚙️ **Network Identifiers (SS7 Base):**
[+] MCC (Country) : ${mcc}
[+] MNC (Network) : ${mnc}
[+] CARRIER       : ${provider}
[+] ROUTING AREA  : ${routingArea}
[+] NET TYPE      : ${networkType}

🔍 **Technical Specifications:**
[+] LINE TYPE     : ${lineType}
[+] ITU-T VALID   : TRUE
[+] SPAM RISK     : ${riskLevel}

📲 **App Footprints (Klik untuk Cek Profil):**
[ WhatsApp ] : ${linkWA}
[ Telegram ] : ${linkTG}
[ Viber ]    : ${linkViber}

☠️ **Breach & Data Leak Search (Dorks):**
[ Cek Pastebin ] : ${dorkPastebin}
[ Cek Dokumen  ] : ${dorkPdf}

🛠️ **CLI Pivot Commands:**
> phoneinfoga scan -n "${e164Format}"
> sherlock ${numClean}
====================================
      `;
    } catch (error: any) {
      return `⚠️ Gagal mengekstrak data forensik.\nError log: ${error.message}`;
    }
  }

  // Fungsi 2: Cek IP Address
  async trackIp(ipTarget: string): Promise<string> {
    try {
      const response = await axios.get(`http://ip-api.com/json/${ipTarget}`);
      const data = response.data;

      if (data.status === 'fail') {
        return '❌ Target tidak valid. Pastikan format IP benar (contoh: 8.8.8.8)';
      }

      return `
🎯 **IP Reconnaissance Report**
========================
🌐 IP Target: ${data.query}
🏢 ISP / Organisasi: ${data.isp} / ${data.org}
🌍 Lokasi: ${data.city}, ${data.regionName}, ${data.country}
🗺️ Koordinat: ${data.lat}, ${data.lon}
🔗 G-Maps: https://www.google.com/maps?q=${data.lat},${data.lon}
========================
*Catatan: Akurasi lokasi bergantung pada registrasi ISP target.*
      `;
    } catch (error) {
      return '⚠️ Gagal melakukan pelacakan ke server API.';
    }
  }

  // Fungsi 3: Nmap Port Scanner
  async scanPorts(ipTarget: string): Promise<string> {
    try {
      // Kita pakai parameter -F (Fast Scan)
      const { stdout } = await execPromise(`nmap -F ${ipTarget}`);
      
      return `
 **Nmap Scan Report**
========================
Target: ${ipTarget}

\`\`\`text
${stdout}
\`\`\`
========================
*Catatan: Gunakan fitur ini dengan bijak.*
      `;
    } catch (error: any) {
      return `⚠️ Gagal melakukan scanning. Pastikan Nmap ter-install di sistem lu dan IP target bisa dijangkau.\nError log: ${error.message}`;
    }
  }

// Fitur 4: WHOIS Domain Lookup (The Real Hacker Way - TCP Port 43)
  async checkWhois(domain: string): Promise<string> {
    try {
      const cleanDomain = domain.replace(/^(?:https?:\/\/)?(?:www\.)?/i, '').split('/')[0];
      
      // Panggil modul bawaan Node.js dan library classic
      const whois = require('whois');
      const util = require('util');
      
      // Ubah fungsi callback jadul jadi modern (Async/Await)
      const lookupWhois = util.promisify(whois.lookup);

      // Tembak langsung ke server WHOIS global (tanpa API perantara!)
      const rawData = await lookupWhois(cleanDomain, { timeout: 10000 });

      // Potong output kalau terlalu panjang (Telegram maksimal 4096 karakter)
      const safeData = rawData.length > 3500 ? rawData.substring(0, 3500) + '\n\n[...DATA TERPOTONG KARENA LIMIT TELEGRAM...]' : rawData;

      return `
🌐 **WHOIS Domain Report**
========================
🎯 Target Domain: ${cleanDomain}

\`\`\`text
${safeData}
\`\`\`
========================
      `;
    } catch (error: any) {
      if (error.message.includes('ETIMEDOUT')) {
        return `⚠️ Timeout: Server WHOIS menolak koneksi (Port 43). \nTips: Pastikan lu mencari ROOT DOMAIN (contoh: widyatama.ac.id), bukan subdomain.`;
      }
      return `⚠️ Gagal melakukan WHOIS.\nError log: ${error.message}`;
    }
}

}