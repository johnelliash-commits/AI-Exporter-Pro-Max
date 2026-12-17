# GitHub पर पहली बार अपलोड

1. ZIP निकालकर ai-exporter-pro-max फ़ोल्डर खोलें। इसी फ़ोल्डर में README.md, LICENSE, .github और extension साथ हैं।
2. प्रकाशन से पहले MIT लाइसेंस और कॉपीराइट नाम जाँच लें।
3. [GitHub Desktop](https://desktop.github.com/) में File → Add local repository से इस फ़ोल्डर को चुनें। यदि Git repository नहीं है तो create a repository विकल्प चुनें। सुनिश्चित करें कि चुनी गई जगह पर README.md सीधे मौजूद है।
4. बदली हुई फ़ाइलों में .github/workflows/check.yml भी जाँचें। पहला commit बनाएँ और Publish repository चुनें। सार्वजनिक करने के लिए Keep this code private का चयन हटाएँ।
5. GitHub में Actions का परिणाम देखें। Settings में private vulnerability reporting चालू करें।

## Git से वैकल्पिक तरीका

[GitHub](https://github.com/new) पर खाली repository बनाएँ। वहाँ README, LICENSE या .gitignore दोबारा न जोड़ें। निकाले गए ai-exporter-pro-max फ़ोल्डर में टर्मिनल खोलकर नीचे दिए YOUR-USERNAME को अपने GitHub नाम से बदलें।

```sh
git init -b main
git add .
git status
git commit -m "Prepare AI Exporter Pro Max 5.3.0 for open source"
git remote add origin https://github.com/YOUR-USERNAME/ai-exporter-pro-max.git
git push -u origin main
```

सोर्स ZIP को अकेली फ़ाइल की तरह अपलोड करने पर README और Actions सक्रिय नहीं होंगे। सभी फ़ोल्डर और छिपी हुई फ़ाइलें भी शामिल करें।
