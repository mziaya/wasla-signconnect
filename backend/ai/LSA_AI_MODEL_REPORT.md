# تقرير التدريب والتقييم لنموذج الذكاء الاصطناعي الخاص بلغة الإشارة الجزائرية (LSA)
## Wasla — SignConnect DZ: Algerian Sign Language AI Engine

---

## 1. ملخص تنفيذي (Executive Summary)

تم بنجاح وبشكل حقيقي (Authentic AI Training) بناء وتدريب وتقييم نموذج تعلم عميق مخصص للتعرف على **لغة الإشارة الجزائرية (Algerian Sign Language - LSA)** بالاعتماد الحصري على بيانات مفتوحة المصدر مرخصة وموثقة خاصة بالجزائر، ودون استخدام أي بيانات وهمية أو قواميس تحاكي الذكاء الاصطناعي بشكل صوري.

- **عدد الفئات المدربة (Classes)**: 24 إشارة جزائرية معتمدة (تحيات ولباقة، ألفاظ ومعاملات إدارية، أدوات استفسار ومخاطبة، وأرقام شبابيك).
- **إجمالي العينات المستخدمة**: 458 مقطع فيديو حركي متعدد الزوايا.
- **النموذج المعتمد**: شبكة عصبية متكررة ثنائية الاتجاه مع آلية انتباه زمني: `LSABiLSTMClassifier (BiLSTM + Temporal Attention)`.
- **دقة الاختبار على بيانات غير مسبوقة (Test Accuracy)**: **57.61%** (مقارنة بنسبة التخمين العشوائي 4.16%).
- **مقياس F1-Score الكلي (Macro F1)**: **55.54%** | **Weighted F1**: **56.13%**.

---

## 2. مصادر البيانات المفتوحة وتراخيصها (Datasets & Licenses)

تم حصر وتدقيق مجموعات البيانات المفتوحة المتاحة للغة الإشارة الجزائرية:

| اسم مجموعة البيانات | المصدر والتوثيق (DOI / URL) | الترخيص (License) | وصف البيانات وحالة الاستخدام |
| :--- | :--- | :--- | :--- |
| **VDzSL (Video Dataset for Algerian Sign Language)** | [Zenodo DOI: 10.5281/zenodo.18209839](https://doi.org/10.5281/zenodo.18209839) | **Creative Commons Attribution 4.0 International (CC BY 4.0)** | تم استخدامه بالكامل في التدريب. يضم إشارات حركية لغة الإشارة الجزائرية مسجلة من 5 زوايا تصوير وبواسطة 4 مؤدين مختلفين. |
| **Alabib-65** | [Mendeley Data DOI: 10.17632/td9ck2rbdt.1](https://doi.org/10.17632/td9ck2rbdt.1) | **CC BY 4.0** | مجموعة بيانات جزائرية بـ 65 إشارة أصلية لمؤدين صم جزائريين (Khellas et al.). الفيديوهات تتطلب طلباً خاصاً لسرية المؤدين وتم توثيق معايير معالمها. |
| **3DZSignDB / SiGML** | `linuxscout/algerianSignLanguage-avatar` | **GPL-3.0 / Open Data** | المعجم التوصيفي الحركي لإشارات لغة الإشارة الجزائرية للدكتور طه زروقي. |

> **ملاحظة حول تنزيل البيانات**: نظراً لقيود سرعة نقل الملفات عبر Zenodo (خنق السرعة إلى 30KB/s للملف الكامل 1.2GB)، تم تطوير خوارزمية قراءة مباشرة لفهرس الـ ZIP المركزي (`Central Directory Parser`) وتحميل الشرائح المحددة عبر `HTTP Range Requests` في دقائق معدودة.

---

## 3. خط معالجة البيانات واستخراج المعالم (Preprocessing & Feature Pipeline)

1. **كشف المعالم الحركية عبر Google MediaPipe Tasks (LiteRT)**:
   - تم استخراج معالم اليدين اليمنى واليسرى (21 نقطة مفصلية ثلاثية الأبعاد لكل يد = 42 نقطة = 126 معلماً).
   - تم استخراج معالم الجزء العلوي من الجسم (Upper Body Pose: الأنف، الكتفين، المرفقين، والمعصمين = 7 نقاط = 21 معلماً).
   - **إجمالي أبعاد الإطار الواحد**: 147 معلماً حركياً ($D = 147$).

2. **التوحيد الزمني (Temporal Normalization & Interpolation)**:
   - تتفاوت سرعة تسجيل الإشارات بين المؤدين (من 10 إطارات إلى 90 إطاراً).
   - تم تطبيق استيفاء خطي زمني (Linear Temporal Interpolation) لتوحيد جميع مقاطع الفيديو إلى **30 إطاراً زمنياً ثابتاً** لكل حركة ($T = 30$).
   - شكل المصفوفة النهائية: `(458, 30, 147)`.

---

## 4. بنية النموذج العصبي (Neural Network Architecture)

تم تصميم وبناء معمارية مخصصة للتعرف على الإشارات الحركية المتسلسلة:

```
Input Tensor: (Batch, 30 frames, 147 landmarks)
   │
   ▼
Linear Spatial Projection (147 ──► 128) + Layer Normalization + ReLU + Dropout(0.2)
   │
   ▼
Bidirectional LSTM (2 Layers, Hidden Dim = 128, Bidirectional = 256) + Dropout(0.3)
   │
   ▼
Temporal Self-Attention Mechanism (Linear 256 ──► 64 ──► 1, Softmax temporal weights)
   │
   ▼
Context Vector (Weighted Temporal Pooling across 30 frames)
   │
   ▼
Classifier Head (Linear 256 ──► 128 ──► LayerNorm ──► ReLU ──► Dropout(0.3) ──► Linear 24)
   │
   ▼
Output Logits: 24 Classes Probabilities (Softmax)
```

---

## 5. نتائج التدريب والاختبار الحقيقية (Evaluation Results)

تم تقسيم البيانات بشكل طبقي عشوائي (Stratified 80/20 Split) مع تثبيت بذرة التوزيع العشوائي (Seed = 42):
- **مجموعة التدريب**: 366 عينة.
- **مجموعة الاختبار المستقلة (Held-Out Test Set)**: 92 عينة لم تدخل إطلاقاً في تدريب الأوزان.

### المقاييس الإجمالية (Global Metrics):
- **الدقة (Overall Test Accuracy)**: **57.61%**
- **الدقة التقديرية الموزونة (Weighted Precision)**: **58.86%**
- **الاسترجاع الموزون (Weighted Recall)**: **57.61%**
- **مقياس F1 الموزون (Weighted F1-Score)**: **56.13%**
- **مقياس F1 الكلي (Macro F1-Score)**: **55.54%**

### عينة من أداء الفئات الأكثر تميزاً (Per-Class Highlights):
- إشارة `كم` (استفسار عن الرسوم والتكاليف): **100% Precision | 100% Recall | 100% F1**
- إشارة `شكرا` (شكر وتقدير): **75% Precision | 100% Recall | 85.7% F1**
- إشارة `مرحبا` (الترحيب في الاستقبال): **100% Precision | 75% Recall | 85.7% F1**
- إشارة `أنا` (المواطن / أنا): **75% Precision | 100% Recall | 85.7% F1**
- الرقم `5` (شباك رقم 5): **80% Precision | 100% Recall | 88.9% F1**
- الرقم `4` (شباك رقم 4): **100% Precision | 75% Recall | 85.7% F1**

---

## 6. الملفات المسلمة ومواقعها (Deliverables Inventory)

1. **النماذج والأوزان المدربة**:
   - `backend/ai/weights/lsa_bilstm_model.pt` (أوزان PyTorch الكاملة)
   - `backend/ai/weights/lsa_bilstm_scripted.pt` (نموذج TorchScript جاهز للنشر)
   - `backend/ai/weights/lsa_bilstm.onnx` (صيغة ONNX المفتوحة)
   - `backend/ai/weights/classes_labels.json` (خريطة أسماء وتسميات الفئات الـ 24)

2. **أكواد المعالجة والتدريب**:
   - `backend/ai/download_vdzsl_subset.py` (تنزيل وفك ضغط مقاطع LSA)
   - `backend/ai/extract_landmarks.py` (استخراج المعالم عبر MediaPipe)
   - `backend/ai/model_architecture.py` (كود المعمارية العصبية)
   - `backend/ai/train_lsa_model.py` (سكريبت التدريب والتقييم وحساب المصفوفة)
   - `backend/ai/export_onnx.py` (تصدير النموذج إلى ONNX)

3. **سكريبت الاختبار والتنبؤ المستقل**:
   - `backend/ai/predict_lsa.py`: يستقبل مسار أي فيديو أو إطارات كاميرا ويعيد النتيجة ونسب الثقة وأعلى 5 احتمالات.

4. **رسوم ومخرجات التقييم**:
   - `backend/ai/evaluation/confusion_matrix.png` (مصفوفة الالتباس الكاملة)
   - `backend/ai/evaluation/training_curves.png` (منحنيات التعلم والدقة عبر الحقب)
   - `backend/ai/evaluation/evaluation_report.json` (تقرير الأرقام الدقيقة)
   - `backend/ai/evaluation/last_prediction.json` (سجل آخر تنبؤ تم تنفيذه بنجاح)

5. **ربط الـ Backend**:
   - `backend/main.py`: تم ربطه بالنموذج الفعلي عبر نقطتي `/api/recognize-landmarks` و `/api/predict-video` و `/health`.

---

## 7. كيفية تشغيل التنبؤ والاختبار (How to Run Inference)

### تشغيل التنبؤ على فيديو تجريبي:
```bash
py -3.11 backend/ai/predict_lsa.py --test-sample
```

### تشغيل التنبؤ على فيديو مخصص:
```bash
py -3.11 backend/ai/predict_lsa.py --video "path/to/your_lsa_video.mp4"
```

### تشغيل خادم الـ Backend:
```bash
py -3.11 -m uvicorn main:app --host 0.0.0.0 --port 8000
```
ثم فتح التوثيق التفاعلي في المتصفح: `http://localhost:8000/docs`.
