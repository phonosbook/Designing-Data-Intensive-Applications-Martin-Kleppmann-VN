---
title: "CHAPTER 7 Transactions"
---

# CHAPTER 7 Transactions

*Một số tác giả đã khẳng định rằng việc hỗ trợ cam kết hai giai đoạn nói chung là quá* *tốn kém vì các vấn đề về hiệu suất hoặc tính khả dụng mà nó mang lại. Chúng tôi tin* *rằng sẽ tốt hơn nếu các lập trình viên ứng dụng giải quyết các vấn đề về hiệu suất do sử* *dụng quá nhiều giao dịch khi có tắc nghẽn phát sinh, thay vì luôn viết mã xung quanh* *việc thiếu giao dịch.* —James Corbett và cộng sự, *Spanner: Cơ sở dữ liệu phân phối* *toàn cầu của Google* (2012)

Trong thực tế khắc nghiệt của hệ thống dữ liệu, nhiều điều có thể xảy ra sai sót:

- Phần mềm hoặc phần cứng cơ sở dữ liệu có thể bị lỗi bất cứ lúc nào (kể cả khi đang trong quá trình ghi).
- Ứng dụng có thể gặp sự cố bất kỳ lúc nào (kể cả khi đang thực hiện nửa chừng một loạt thao tác).
- Sự gián đoạn trong mạng có thể bất ngờ cắt đứt ứng dụng khỏi cơ sở dữ liệu hoặc một nút cơ sở dữ liệu này khỏi một nút cơ sở dữ liệu khác.
- Một số máy khách có thể ghi vào cơ sở dữ liệu cùng lúc, ghi đè các thay đổi của nhau.
- Khách hàng có thể đọc dữ liệu vô nghĩa vì nó chỉ được cập nhật một phần.
- Điều kiện cạnh tranh giữa các khách hàng có thể gây ra lỗi đáng ngạc nhiên.

Để đáng tin cậy, hệ thống phải xử lý những lỗi này và đảm bảo rằng chúng không gây ra lỗi nghiêm trọng cho toàn bộ hệ thống.  Tuy nhiên, việc thực hiện các cơ chế chịu lỗi là rất nhiều công việc. Nó đòi hỏi phải suy nghĩ cẩn thận về tất cả những điều có thể sai sót và rất nhiều thử nghiệm để đảm bảo rằng giải pháp thực sự hiệu quả.

Trong nhiều thập kỷ,  *giao dịch* là cơ chế được lựa chọn để đơn giản hóa những vấn đề này.  Giao dịch là một cách để ứng dụng nhóm nhiều lần đọc và ghi lại với nhau thành một đơn vị logic. Về mặt khái niệm, tất cả việc đọc và ghi trong một giao dịch được thực hiện dưới dạng một thao tác: toàn bộ giao dịch thành công (*cam kết*) hoặc thất bại (*hủy bỏ*,  *khôi phục*).  Nếu thất bại, ứng dụng có thể thử lại một cách an toàn. Với các giao dịch, việc xử lý lỗi trở nên đơn giản hơn nhiều đối với ứng dụng vì nó không cần phải lo lắng về lỗi một phần—tức là trường hợp một số thao tác thành công và một số thao tác thất bại (vì bất kỳ lý do gì).

Nếu bạn đã dành nhiều năm làm việc với các giao dịch thì chúng có vẻ hiển nhiên nhưng chúng ta không nên coi đó là điều hiển nhiên. Giao dịch không phải là quy luật tự nhiên; chúng được tạo ra với mục đích là  *đơn giản hóa mô hình lập trình* cho các ứng dụng truy cập cơ sở dữ liệu.  Bằng cách sử dụng các giao dịch, ứng dụng có thể bỏ qua một số tình huống lỗi tiềm ẩn và các vấn đề tương tranh nhất định vì cơ sở dữ liệu sẽ xử lý chúng (chúng tôi gọi những *đảm bảo an toàn* này).

Không phải mọi ứng dụng đều cần giao dịch và đôi khi có những lợi thế khi làm suy yếu các đảm bảo giao dịch hoặc từ bỏ chúng hoàn toàn (ví dụ: để đạt được hiệu suất cao hơn hoặc tính sẵn sàng cao hơn).  Một số đặc tính an toàn có thể đạt được mà không cần giao dịch.

Làm thế nào để bạn biết liệu bạn có cần giao dịch hay không? Để trả lời câu hỏi đó, trước tiên chúng ta cần hiểu chính xác những gì đảm bảo an toàn mà giao dịch có thể cung cấp và những chi phí liên quan đến chúng.  Mặc dù các giao dịch thoạt nhìn có vẻ đơn giản nhưng thực tế có nhiều chi tiết tinh tế nhưng quan trọng.

Trong chương này, chúng ta sẽ xem xét nhiều ví dụ về những điều có thể xảy ra sai sót và khám phá các thuật toán mà cơ sở dữ liệu sử dụng để bảo vệ khỏi những vấn đề đó.  Chúng ta sẽ đặc biệt đi sâu vào lĩnh vực kiểm soát đồng thời, thảo luận về các loại điều kiện chạy đua khác nhau có thể xảy ra và cách cơ sở dữ liệu triển khai các mức cách ly như *đã cam kết đọc*, *cách ly ảnh chụp nhanh* và *khả năng tuần tự hóa*.

Chương này áp dụng cho cả cơ sở dữ liệu nút đơn và cơ sở dữ liệu phân tán; trong Chương 8 chúng ta sẽ tập trung thảo luận về những thách thức cụ thể chỉ phát sinh trong các hệ thống phân tán.

## Khái niệm trơn trượt về một giao dịch

Hầu hết tất cả các cơ sở dữ liệu quan hệ ngày nay và một số cơ sở dữ liệu phi quan hệ đều hỗ trợ các giao dịch. Hầu hết chúng đều tuân theo phong cách được IBM System R, cơ sở dữ liệu SQL đầu tiên, giới thiệu vào năm 1975 \[1, 2, 3\]. Mặc dù một số chi tiết triển khai đã thay đổi, ý tưởng chung vẫn gần như giống nhau trong 40 năm: hỗ trợ giao dịch trong MySQL, PostgreSQL, Oracle, SQL Server, v.v., tương tự một cách kỳ lạ với System R.

Vào cuối những năm 2000, cơ sở dữ liệu phi quan hệ (NoSQL) bắt đầu trở nên phổ biến. Họ nhằm mục đích cải thiện hiện trạng quan hệ bằng cách đưa ra lựa chọn các mô hình dữ liệu mới (xem Chương 2) và bằng cách bao gồm sao chép (Chương 5) và phân vùng (Chương 6) theo mặc định. Các giao dịch là nạn nhân chính của phong trào này: nhiều cơ sở dữ liệu thế hệ mới này đã từ bỏ hoàn toàn các giao dịch hoặc định nghĩa lại từ này để mô tả một tập hợp đảm bảo yếu hơn nhiều so với những gì đã được hiểu trước đây \[4\].

Với sự cường điệu xung quanh loại cơ sở dữ liệu phân tán mới này, đã xuất hiện niềm tin phổ biến rằng các giao dịch là phản đề của khả năng mở rộng và bất kỳ hệ thống quy mô lớn nào cũng sẽ phải từ bỏ các giao dịch để duy trì hiệu suất tốt và tính sẵn sàng cao \[5, 6\].  Mặt khác, các đảm bảo giao dịch đôi khi được các nhà cung cấp cơ sở dữ liệu đưa ra như một yêu cầu thiết yếu đối với “các ứng dụng nghiêm túc” với “dữ liệu có giá trị”. Cả hai quan điểm đều là cường điệu thuần túy.

Sự thật không đơn giản như vậy: giống như mọi lựa chọn thiết kế kỹ thuật khác, các giao dịch đều có những ưu điểm và hạn chế. Để hiểu được những sự đánh đổi đó, chúng ta hãy đi vào chi tiết về những đảm bảo mà các giao dịch có thể mang lại—cả trong hoạt động bình thường và trong nhiều trường hợp cực đoan (nhưng thực tế) khác nhau. **Ý nghĩa của ACID** Sự đảm bảo an toàn do các giao dịch cung cấp thường được mô tả bằng từ viết tắt nổi tiếng *ACID*, viết tắt của *Tính nguyên tử*, *Tính nhất quán*, *Cách ly* và *Độ bền*. Nó được Theo Härder và Andreas Reuter đặt ra vào năm 1983 trong nỗ lực thiết lập thuật ngữ chính xác cho các cơ chế chịu lỗi trong cơ sở dữ liệu.

Tuy nhiên, trên thực tế, việc triển khai ACID của một cơ sở dữ liệu không bằng việc triển khai ACID của cơ sở dữ liệu khác.  Ví dụ, như chúng ta sẽ thấy, có rất nhiều sự mơ hồ xung quanh ý nghĩa của *sự cô lập* \[8\]. Ý tưởng cấp cao là hợp lý, nhưng ma quỷ nằm ở chi tiết. Ngày nay, khi một hệ thống tuyên bố là “tuân thủ ACID”, thì không rõ bạn thực sự có thể mong đợi điều gì đảm bảo.  ACID không may đã trở thành một thuật ngữ tiếp thị.

(Các hệ thống không đáp ứng tiêu chí ACID đôi khi được gọi là  *BASE*, viết tắt của *Về cơ bản có sẵn*,  *Trạng thái mềm* và  *Tính nhất quán cuối cùng* \[9. Điều này thậm chí còn mơ hồ hơn định nghĩa về ACID. Có vẻ như định nghĩa hợp lý duy nhất về BASE là "không phải ACID"; tức là, nó có thể có nghĩa là hầu hết mọi thứ bạn muốn.) Hãy cùng tìm hiểu các định nghĩa về tính nguyên tử, tính nhất quán, sự cô lập và độ bền, vì điều này sẽ cho phép chúng ta tinh chỉnh ý tưởng về giao dịch của mình.

### Atomicity

Nói chung, *nguyên tử* đề cập đến một cái gì đó không thể chia thành các phần nhỏ hơn. Từ này có nghĩa tương tự nhưng khác nhau một cách tinh tế trong các ngành khác nhau của máy tính.

**The Slippery Concept of a Transaction** **|** **223** ing. Ví dụ, trong lập trình đa luồng, nếu một luồng thực thi một thao tác nguyên tử, điều đó có nghĩa là không có cách nào một luồng khác có thể nhìn thấy kết quả chưa hoàn thành của thao tác đó. Hệ thống chỉ có thể ở trạng thái trước khi hoạt động hoặc sau khi hoạt động, không phải trạng thái nào đó ở giữa.

Ngược lại, trong ngữ cảnh của ACID, tính nguyên tử *không phải* liên quan đến tính đồng thời. Nó không mô tả điều gì sẽ xảy ra nếu một số quy trình cố gắng truy cập cùng một dữ liệu cùng một lúc, vì điều đó được đề cập trong chữ *I*, dành cho *cách ly* (xem “Cách ly” trên trang 225).

Đúng hơn, tính nguyên tử của ACID mô tả điều gì sẽ xảy ra nếu máy khách muốn thực hiện một số thao tác ghi, nhưng lỗi xảy ra sau khi một số thao tác ghi đã được xử lý—ví dụ: một quy trình gặp sự cố, kết nối mạng bị gián đoạn, đĩa trở nên đầy hoặc một số hạn chế về tính toàn vẹn bị vi phạm.  Nếu các thao tác ghi được nhóm lại với nhau thành một giao dịch nguyên tử và giao dịch không thể hoàn thành (*đã cam* *kết*) do lỗi thì giao dịch đó  *bị hủy bỏ* và cơ sở dữ liệu phải loại bỏ hoặc hoàn tác mọi thao tác ghi mà nó đã thực hiện cho đến nay trong giao dịch đó.

Nếu không có tính nguyên tử, nếu xảy ra lỗi trong quá trình thực hiện nhiều thay đổi, thật khó để biết thay đổi nào có hiệu lực và thay đổi nào không. Ứng dụng có thể thử lại nhưng điều đó có nguy cơ thực hiện cùng một thay đổi hai lần, dẫn đến dữ liệu trùng lặp hoặc không chính xác.  Atomicity đơn giản hóa vấn đề này: nếu một giao dịch bị hủy, ứng dụng có thể chắc chắn rằng nó không thay đổi bất cứ điều gì, vì vậy nó có thể được thử lại một cách an toàn. Khả năng hủy bỏ một giao dịch do lỗi và loại bỏ tất cả các lần ghi từ giao dịch đó là tính năng xác định tính nguyên tử của ACID. Có lẽ *tính có thể hủy bỏ* sẽ là một thuật ngữ tốt hơn *tính nguyên tử*, nhưng chúng ta sẽ sử dụng *tính nguyên tử* vì đó là từ thông dụng.

**Tính nhất quán** Từ *tính nhất quán* bị quá tải khủng khiếp:

- Trong Chương 5, chúng ta đã thảo luận về  *tính nhất quán của bản sao* và vấn đề về  *tính nhất quán cuối cùng* phát sinh trong các hệ thống được sao chép không đồng bộ (xem “Các vấn đề về độ trễ của bản sao” trên trang 161).
- *Băm nhất quán* là một cách tiếp cận phân vùng mà một số hệ thống sử dụng để tái cân bằng (xem “Băm nhất quán” trên trang 204).
- Trong định lý CAP (xem Chương 9), từ *tính nhất quán* được dùng để chỉ *khả* *năng tuyến tính hóa* (xem “Khả năng tuyến tính hóa” ở trang 324).
- Trong ngữ cảnh của ACID, *tính nhất quán* đề cập đến khái niệm dành riêng cho ứng dụng về cơ sở dữ liệu ở “trạng thái tốt”.

Thật không may là cùng một từ được sử dụng với ít nhất bốn nghĩa khác nhau.

Ý tưởng về tính nhất quán của ACID là bạn có một số tuyên bố nhất định về dữ liệu của mình (*bất biến*) phải luôn đúng—ví dụ: trong hệ thống kế toán, tín dụng và ghi nợ trên tất cả các tài khoản phải luôn được cân bằng. Nếu một giao dịch bắt đầu với một cơ sở dữ liệu hợp lệ theo các bất biến này và bất kỳ thao tác ghi nào trong quá trình giao dịch đều giữ nguyên tính hợp lệ thì bạn có thể chắc chắn rằng các bất biến đó luôn được thỏa mãn. Tuy nhiên, ý tưởng về tính nhất quán này phụ thuộc vào khái niệm bất biến của ứng dụng và trách nhiệm của ứng dụng là xác định chính xác các giao dịch của mình để chúng duy trì tính nhất quán.  Đây không phải là điều mà cơ sở dữ liệu có thể đảm bảo: nếu bạn viết dữ liệu xấu vi phạm các bất biến của bạn, cơ sở dữ liệu sẽ không thể ngăn cản bạn. (Cơ sở dữ liệu có thể kiểm tra một số loại bất biến cụ thể, ví dụ như sử dụng ràng buộc khóa ngoại hoặc ràng buộc duy nhất. Tuy nhiên, nói chung, ứng dụng xác định dữ liệu nào là hợp lệ hay không hợp lệ—cơ sở dữ liệu chỉ lưu trữ dữ liệu đó.) Tính nguyên tử, sự cô lập và độ bền là các thuộc tính của cơ sở dữ liệu, trong khi tính nhất quán (theo nghĩa ACID) là một thuộc tính của ứng dụng. Ứng dụng có thể dựa vào các thuộc tính nguyên tử và cách ly của cơ sở dữ liệu để đạt được tính nhất quán, nhưng điều đó không phụ thuộc vào cơ sở dữ liệu. Như vậy chữ C không thực sự thuộc về ACID.i

### Cách ly

Hầu hết các cơ sở dữ liệu được truy cập bởi nhiều khách hàng cùng một lúc. Sẽ không có vấn đề gì nếu họ đang đọc và ghi các phần khác nhau của cơ sở dữ liệu, nhưng nếu họ đang truy cập vào cùng một bản ghi cơ sở dữ liệu, bạn có thể gặp phải các vấn đề tương tranh (điều kiện tương tranh). Hình 7-1 là một ví dụ đơn giản về loại vấn đề này.  Giả sử bạn có hai máy khách đồng thời tăng bộ đếm được lưu trữ trong cơ sở dữ liệu. Mỗi khách hàng cần đọc giá trị hiện tại, cộng 1 và ghi lại giá trị mới (giả sử không có thao tác tăng dần nào được tích hợp trong cơ sở dữ liệu). Trong Hình 7-1, bộ đếm lẽ ra phải tăng từ 42 lên 44, vì đã xảy ra hai lần tăng, nhưng thực tế nó chỉ lên 43 do điều kiện của cuộc đua.

*Cách ly* theo nghĩa ACID có nghĩa là các giao dịch thực hiện đồng thời được cách ly với nhau: chúng không thể giẫm lên chân nhau. Các sách giáo khoa cơ sở dữ liệu cổ điển chính thức hóa sự cô lập dưới dạng *khả năng tuần tự hóa*, có nghĩa là mỗi giao dịch có thể giả vờ rằng đó là giao dịch duy nhất chạy trên toàn bộ cơ sở dữ liệu. Cơ sở dữ liệu đảm bảo rằng khi các giao dịch được thực hiện, kết quả giống như khi chúng chạy *nối tiếp* (lần lượt), mặc dù trên thực tế chúng có thể chạy đồng thời \[10\].

i. Joe Hellerstein has remarked that the C in ACID was “tossed in to make the acronym work” in Härder and Reuter’s paper \[7\], and that it wasn’t considered important at the time.

**The Slippery Concept of a Transaction** **|** **225**

![Hình](/img/p248-64.jpg)

*Hình 7-1. Điều kiện chạy đua giữa hai khách hàng đồng thời tăng bộ đếm.*

Tuy nhiên, trong thực tế, cách ly tuần tự hóa hiếm khi được sử dụng vì nó gây ảnh hưởng đến hiệu suất. Một số cơ sở dữ liệu phổ biến, chẳng hạn như Oracle 11g, thậm chí không triển khai nó. Trong Oracle có một mức cô lập được gọi là “có thể tuần tự hóa”, nhưng nó thực sự triển khai một thứ gọi là *cách ly ảnh chụp nhanh*, mức độ đảm bảo yếu hơn khả năng tuần tự hóa \[8, 11\]. Chúng ta sẽ khám phá cách ly ảnh chụp nhanh và các hình thức cách ly khác trong “Mức cách ly yếu” ở trang 233.

### Độ bền

Mục đích của hệ thống cơ sở dữ liệu là cung cấp một nơi an toàn nơi dữ liệu có thể được lưu trữ mà không sợ bị mất. *Độ bền* là lời hứa rằng một khi giao dịch được thực hiện thành công, mọi dữ liệu nó đã ghi sẽ không bị lãng quên, ngay cả khi có lỗi phần cứng hoặc cơ sở dữ liệu gặp sự cố.

Trong cơ sở dữ liệu một nút, độ bền thường có nghĩa là dữ liệu đã được ghi vào bộ lưu trữ cố định như ổ cứng hoặc SSD. Nó cũng thường liên quan đến nhật ký ghi trước hoặc tương tự (xem “Làm cho cây B trở nên đáng tin cậy” trên trang 82), cho phép khôi phục trong trường hợp cấu trúc dữ liệu trên đĩa bị hỏng. Trong cơ sở dữ liệu được sao chép, độ bền có thể có nghĩa là dữ liệu đã được sao chép thành công sang một số nút. Để đảm bảo độ bền, cơ sở dữ liệu phải đợi cho đến khi quá trình ghi hoặc sao chép này hoàn tất trước khi báo cáo một giao dịch được cam kết thành công.

Như đã thảo luận trong “Độ tin cậy” ở trang 6, độ bền hoàn hảo không tồn tại: nếu tất cả ổ đĩa cứng và tất cả bản sao lưu của bạn bị phá hủy cùng lúc, thì rõ ràng cơ sở dữ liệu của bạn không thể làm gì để cứu bạn.

## Nhân rộng và độ bền

Trong lịch sử, độ bền có nghĩa là ghi vào băng lưu trữ. Khi đó nó được hiểu là ghi vào đĩa hoặc SSD.  Gần đây hơn, nó đã được điều chỉnh để có nghĩa là sao chép. Việc triển khai nào tốt hơn?

Sự thật là không có gì là hoàn hảo:

- Nếu bạn ghi vào đĩa và máy bị chết, mặc dù dữ liệu của bạn không bị mất nhưng vẫn không thể truy cập được cho đến khi bạn sửa máy hoặc chuyển đĩa sang máy khác. Hệ thống nhân rộng có thể vẫn có sẵn.
- Một lỗi tương quan—mất điện hoặc lỗi làm hỏng mọi nút trên một đầu vào cụ thể—có thể loại bỏ tất cả các bản sao cùng một lúc (xem “Độ tin cậy” trên trang 6), làm mất mọi dữ liệu chỉ có trong bộ nhớ. Do đó, việc ghi vào đĩa vẫn phù hợp với cơ sở dữ liệu trong bộ nhớ.
- Trong một hệ thống được sao chép không đồng bộ, các lần ghi gần đây có thể bị mất khi nút dẫn đầu không khả dụng (xem “Xử lý tình trạng ngừng hoạt động của nút” trên trang 156).
- Khi mất điện đột ngột, SSD nói riêng đôi khi được chứng minh là vi phạm những đảm bảo mà chúng phải cung cấp: thậm chí `fsync` cũng không được đảm bảo hoạt động chính xác \[12\]. Phần sụn của đĩa có thể có lỗi, giống như bất kỳ loại phần mềm nào khác \[13, 14\].
- Các tương tác tinh vi giữa công cụ lưu trữ và việc triển khai hệ thống tệp có thể dẫn đến các lỗi khó theo dõi và có thể khiến các tệp trên đĩa bị hỏng sau sự cố \[15, 16\].
- Dữ liệu trên đĩa có thể dần dần bị hỏng mà không bị phát hiện \[17\]. Nếu dữ liệu đã bị hỏng một thời gian, các bản sao và bản sao lưu gần đây cũng có thể bị hỏng. Trong trường hợp này, bạn sẽ cần cố gắng khôi phục dữ liệu từ bản sao lưu lịch sử.
- Một nghiên cứu về SSD cho thấy khoảng 30% đến 80% ổ đĩa phát triển ít nhất một khối xấu trong bốn năm hoạt động đầu tiên \[18\]. Ổ cứng từ tính có tỷ lệ bad Sector thấp hơn nhưng tỷ lệ hỏng hoàn toàn cao hơn SSD.
- Nếu ổ SSD bị ngắt kết nối nguồn, nó có thể bắt đầu mất dữ liệu trong vòng vài tuần, tùy thuộc vào nhiệt độ \[19\].

Trong thực tế, không có một kỹ thuật nào có thể đảm bảo tuyệt đối. Chỉ có nhiều kỹ thuật giảm thiểu rủi ro khác nhau, bao gồm ghi vào đĩa, sao chép vào máy từ xa và sao lưu—và chúng có thể và nên được sử dụng cùng nhau.  Như mọi khi, sẽ là khôn ngoan nếu bạn chấp nhận bất kỳ “sự đảm bảo” về mặt lý thuyết nào một cách thận trọng.

**The Slippery Concept of a Transaction** **|** **227**

### Thao tác một đối tượng và đa đối tượng

Tóm lại, trong ACID, tính nguyên tử và sự cô lập mô tả những gì cơ sở dữ liệu nên làm nếu khách hàng thực hiện nhiều lần ghi trong cùng một giao dịch:

*Tính nguyên tử* Nếu lỗi xảy ra giữa chừng trong chuỗi ghi, giao dịch sẽ bị hủy bỏ và các lần ghi được thực hiện cho đến thời điểm đó sẽ bị loại bỏ.  Nói cách khác, cơ sở dữ liệu giúp bạn không phải lo lắng về lỗi một phần bằng cách đưa ra sự đảm bảo tất cả hoặc không có gì.

*Cách ly* Các giao dịch chạy đồng thời không nên can thiệp lẫn nhau.  Ví dụ: nếu một giao dịch thực hiện một số lần ghi, thì giao dịch khác sẽ thấy tất cả hoặc không có lần ghi nào trong số đó, nhưng không thấy một số tập hợp con.

Các định nghĩa này giả định rằng bạn muốn sửa đổi một số đối tượng (hàng, tài liệu, bản ghi) cùng một lúc. Những *giao dịch đa đối tượng* như vậy thường cần thiết nếu một số phần dữ liệu cần được đồng bộ hóa. Hình 7-2 thể hiện một ví dụ từ một ứng dụng email. Để hiển thị số lượng tin nhắn chưa đọc của người dùng, bạn có thể truy vấn một số thứ như:

```
SELECT COUNT(*) FROM emails WHERE recipient_id = 2 AND unread_flag = true
```

Tuy nhiên, bạn có thể thấy truy vấn này quá chậm nếu có nhiều email và quyết định lưu trữ số lượng thư chưa đọc trong một trường riêng biệt (một kiểu không chuẩn hóa).  Bây giờ, bất cứ khi nào có tin nhắn mới đến, bạn cũng phải tăng bộ đếm chưa đọc và bất cứ khi nào một tin nhắn được đánh dấu là đã đọc, bạn cũng phải giảm bộ đếm chưa đọc.

Trong Hình 7-2, người dùng 2 gặp phải sự cố bất thường: danh sách hộp thư hiển thị một thư chưa đọc nhưng bộ đếm hiển thị không có thư chưa đọc vì việc tăng bộ đếm vẫn chưa xảy ra.ii Việc cách ly sẽ ngăn chặn vấn đề này bằng cách đảm bảo rằng người dùng 2 nhìn thấy cả email đã chèn và bộ đếm được cập nhật hoặc không thấy cả hai, nhưng không phải là điểm giữa chừng không nhất quán.

ii. Arguably, an incorrect counter in an email application is not a particularly critical problem. Alternatively, think of a customer account balance instead of an unread counter, and a payment transaction instead of an email.

![Hình](/img/p251-65.jpg)

*Hình 7-2. Vi phạm sự cô lập: một giao dịch đọc phần ghi không được cam kết của* *một giao dịch khác (“đọc bẩn”).*

Hình 7-3 minh họa sự cần thiết của tính nguyên tử: nếu xảy ra lỗi ở đâu đó trong quá trình giao dịch, nội dung của hộp thư và bộ đếm chưa đọc có thể không đồng bộ. Trong giao dịch nguyên tử, nếu cập nhật bộ đếm không thành công, giao dịch sẽ bị hủy và email được chèn sẽ bị khôi phục.

![Hình](/img/p251-66.jpg)

*Hình 7-3. Tính nguyên tử đảm bảo rằng nếu xảy ra lỗi thì mọi thao tác ghi trước đó* *từ giao dịch đó sẽ được hoàn tác để tránh trạng thái không nhất quán.*

Các giao dịch đa đối tượng yêu cầu một số cách để xác định hoạt động đọc và ghi nào thuộc về cùng một giao dịch.  Trong cơ sở dữ liệu quan hệ, việc này thường được thực hiện dựa trên kết nối TCP của máy khách với máy chủ cơ sở dữ liệu: trên bất kỳ kết nối cụ thể nào, mọi thứ giữa câu lệnh `BEGIN TRANSACTION` và `COMMIT` đều được coi là một phần của cùng một giao dịch.iii

iii. This is not ideal. If the TCP connection is interrupted, the transaction must be aborted. If the interruption happens after the client has requested a commit but before the server acknowledges that the commit hap‐ pened, the client doesn’t know whether the transaction was committed or not. To solve this issue, a transac‐ tion manager can group operations by a unique transaction identifier that is not bound to a particular TCP connection. We will return to this topic in “The End-to-End Argument for Databases” on page 516.

**The Slippery Concept of a Transaction** **|** **229**

Mặt khác, nhiều cơ sở dữ liệu phi quan hệ không có cách nhóm các hoạt động lại với nhau như vậy.  Ngay cả khi có API đa đối tượng (ví dụ: kho lưu trữ khóa-giá trị có thể có thao tác *đa đặt* cập nhật một số khóa trong một thao tác), điều đó không nhất thiết có nghĩa là nó có ngữ nghĩa giao dịch: lệnh có thể thành công đối với một số khóa và không thành công đối với các khóa khác, khiến cơ sở dữ liệu ở trạng thái cập nhật một phần.

### Ghi một đối tượng

Tính nguyên tử và sự cô lập cũng được áp dụng khi một đối tượng bị thay đổi. Ví dụ: hãy tưởng tượng bạn đang viết một tài liệu JSON 20 KB vào cơ sở dữ liệu:

- Nếu kết nối mạng bị gián đoạn sau khi 10 KB đầu tiên được gửi đi, cơ sở dữ liệu có lưu trữ đoạn JSON 10 KB không thể phân tích cú pháp đó không?
- Nếu mất điện trong khi cơ sở dữ liệu đang trong quá trình ghi đè giá trị trước đó trên đĩa, bạn có kết thúc bằng việc ghép các giá trị cũ và mới lại với nhau không?
- Nếu một khách hàng khác đọc tài liệu đó trong khi quá trình ghi đang diễn ra, liệu nó có thấy giá trị được cập nhật một phần không?

Những vấn đề đó sẽ cực kỳ khó hiểu, do đó, các công cụ lưu trữ hầu như đều nhằm mục đích cung cấp tính nguyên tử và sự cô lập ở cấp độ của một đối tượng (chẳng hạn như cặp khóa-giá trị) trên một nút. Tính nguyên tử có thể được triển khai bằng cách sử dụng nhật ký để khắc phục sự cố (xem “Làm cho cây B trở nên đáng tin cậy” trên trang 82) và có thể thực hiện cách ly bằng cách sử dụng khóa trên mỗi đối tượng (chỉ cho phép một luồng truy cập vào một đối tượng tại một thời điểm).

Một số cơ sở dữ liệu cũng cung cấp các thao tác nguyên tử phức tạp hơn,iv chẳng hạn như thao tác tăng dần, giúp loại bỏ nhu cầu về chu trình đọc-sửa-ghi như trong Hình 7-1. Phổ biến tương tự là thao tác so sánh và đặt, cho phép ghi chỉ xảy ra nếu giá trị không được người khác thay đổi đồng thời (xem “So sánh và đặt” trên trang 245).

Các thao tác đối tượng đơn này rất hữu ích vì chúng có thể ngăn chặn các cập nhật bị mất khi một số máy khách cố gắng ghi đồng thời vào cùng một đối tượng (xem “Ngăn chặn các cập nhật bị mất” trên trang 242). Tuy nhiên, chúng không phải là giao dịch theo nghĩa thông thường của từ này. Các hoạt động so sánh và thiết lập và các hoạt động đối tượng đơn lẻ khác được mệnh danh là “giao dịch trọng lượng nhẹ” hoặc thậm chí là “ACID” cho mục đích tiếp thị \[20, 21, 22\], nhưng thuật ngữ đó gây hiểu nhầm.  Một giao dịch thường được hiểu là một cơ chế nhóm nhiều thao tác trên nhiều đối tượng thành một đơn vị thực thi.

iv. Strictly speaking, the term *atomic increment* uses the word *atomic* in the sense of multi-threaded pro‐ gramming. In the context of ACID, it should actually be called *isolated* or *serializable* increment. But that’s getting nitpicky.

### Nhu cầu giao dịch đa đối tượng

Nhiều kho dữ liệu phân tán đã từ bỏ các giao dịch đa đối tượng vì chúng khó thực hiện trên các phân vùng và chúng có thể cản trở một số tình huống yêu cầu tính sẵn sàng hoặc hiệu suất rất cao.  Tuy nhiên, về cơ bản không có gì ngăn cản các giao dịch trong cơ sở dữ liệu phân tán và chúng ta sẽ thảo luận về việc triển khai các giao dịch phân tán trong Chương 9.

Nhưng chúng ta có cần giao dịch đa đối tượng không? Có thể triển khai bất kỳ ứng dụng nào chỉ với mô hình dữ liệu khóa-giá trị và các hoạt động đối tượng đơn lẻ không? Có một số trường hợp sử dụng trong đó việc chèn, cập nhật và xóa một đối tượng là đủ.  Tuy nhiên, trong nhiều trường hợp khác việc ghi vào nhiều đối tượng khác nhau cần phải có sự phối hợp:

- Trong mô hình dữ liệu quan hệ, một hàng trong một bảng thường có tham chiếu khóa ngoài đến một hàng trong bảng khác. (Tương tự, trong mô hình dữ liệu dạng đồ thị, một đỉnh có các cạnh với các đỉnh khác.) Giao dịch đa đối tượng cho phép bạn đảm bảo rằng các tham chiếu này vẫn hợp lệ: khi chèn một số bản ghi tham chiếu lẫn nhau, các khóa ngoại phải chính xác và cập nhật, nếu không dữ liệu sẽ trở nên vô nghĩa.
- Trong mô hình dữ liệu tài liệu, các trường cần được cập nhật cùng nhau thường nằm trong cùng một tài liệu, được coi là một đối tượng—không cần giao dịch đa đối tượng khi cập nhật một tài liệu. Tuy nhiên, cơ sở dữ liệu tài liệu thiếu chức năng nối cũng khuyến khích việc không chuẩn hóa (xem “Cơ sở dữ liệu quan hệ so với tài liệu ngày nay” trên trang 38).  Khi thông tin không chuẩn hóa cần được cập nhật, như trong ví dụ ở Hình 7-2, bạn cần cập nhật nhiều tài liệu cùng một lúc. Các giao dịch rất hữu ích trong trường hợp này để ngăn dữ liệu không chuẩn hóa không đồng bộ.
- Trong cơ sở dữ liệu có chỉ mục phụ (hầu hết mọi thứ ngoại trừ kho lưu trữ khóa-giá trị thuần túy), chỉ mục cũng cần được cập nhật mỗi khi bạn thay đổi giá trị. Các chỉ mục này là các đối tượng cơ sở dữ liệu khác nhau theo quan điểm giao dịch: ví dụ: nếu không có sự cô lập giao dịch, một bản ghi có thể xuất hiện trong một chỉ mục này nhưng không xuất hiện trong một chỉ mục khác vì việc cập nhật lên chỉ mục thứ hai vẫn chưa diễn ra. Các ứng dụng như vậy vẫn có thể được triển khai mà không cần giao dịch. Tuy nhiên, việc xử lý lỗi sẽ trở nên phức tạp hơn nhiều nếu không có tính nguyên tử và việc thiếu sự cô lập có thể gây ra các vấn đề tương tranh. Chúng ta sẽ thảo luận những điều đó trong “Mức độ cô lập yếu” ở trang 233 và khám phá các phương pháp thay thế ở Chương 12. **Xử lý lỗi và hủy bỏ** Đặc điểm chính của giao dịch là nó có thể bị hủy bỏ và thử lại một cách an toàn nếu xảy ra lỗi. Cơ sở dữ liệu ACID dựa trên triết lý này: nếu cơ sở dữ liệu gặp nguy hiểm

**The Slippery Concept of a Transaction** **|** **231** vi phạm sự đảm bảo về tính nguyên tử, sự cô lập hoặc độ bền của nó, nó thà từ bỏ giao dịch hoàn toàn còn hơn cho phép giao dịch vẫn còn dang dở.

Tuy nhiên, không phải tất cả các hệ thống đều tuân theo triết lý đó. Đặc biệt, các kho dữ liệu có bản sao không có người chỉ huy (xem “Bản sao không có người chỉ huy” ở trang 177) hoạt động hiệu quả hơn trên cơ sở “nỗ lực tốt nhất”, có thể tóm tắt là “cơ sở dữ liệu sẽ làm hết sức có thể và nếu gặp lỗi, nó sẽ không hoàn tác những gì nó đã làm”—vì vậy trách nhiệm của ứng dụng là khắc phục lỗi.

Lỗi chắc chắn sẽ xảy ra, nhưng nhiều nhà phát triển phần mềm chỉ thích nghĩ về con đường hạnh phúc hơn là sự phức tạp của việc xử lý lỗi. Ví dụ: các khung ánh xạ quan hệ đối tượng (ORM) phổ biến như ActiveRecord và Django của Rails không thử lại các giao dịch bị hủy—lỗi thường dẫn đến một ngoại lệ xuất hiện trong ngăn xếp, do đó mọi đầu vào của người dùng sẽ bị loại bỏ và người dùng nhận được thông báo lỗi. Đây là một điều đáng tiếc vì mục đích chung của việc hủy bỏ là để cho phép thử lại một cách an toàn. Mặc dù việc thử lại một giao dịch bị hủy là một cơ chế xử lý lỗi đơn giản và hiệu quả nhưng nó không hoàn hảo:

- Nếu giao dịch thực sự thành công nhưng mạng không thành công trong khi máy chủ cố gắng xác nhận cam kết thành công với máy khách (vì vậy máy khách cho rằng giao dịch đó không thành công), thì việc thử lại giao dịch sẽ khiến giao dịch được thực hiện hai lần—trừ khi bạn có cơ chế chống trùng lặp cấp ứng dụng bổ sung tại chỗ.
- Nếu lỗi là do quá tải, việc thử lại giao dịch sẽ khiến vấn đề trở nên tồi tệ hơn chứ không tốt hơn.  Để tránh những chu kỳ phản hồi như vậy, bạn có thể giới hạn số lần thử lại, sử dụng thời gian chờ theo cấp số nhân và xử lý các lỗi liên quan đến quá tải khác với các lỗi khác (nếu có thể).
- Chỉ nên thử lại sau các lỗi nhất thời (ví dụ do bế tắc, vi phạm cách ly, gián đoạn mạng tạm thời và chuyển đổi dự phòng);  sau một lỗi cố định (ví dụ: vi phạm ràng buộc), việc thử lại sẽ là vô nghĩa.
- Nếu giao dịch cũng có tác dụng phụ bên ngoài cơ sở dữ liệu thì những tác dụng phụ đó có thể xảy ra ngay cả khi giao dịch bị hủy bỏ. Ví dụ: nếu bạn đang gửi email, bạn sẽ không muốn gửi lại email đó mỗi lần thử lại giao dịch. Nếu bạn muốn đảm bảo rằng một số hệ thống khác nhau cùng cam kết hoặc hủy bỏ, cam kết hai giai đoạn có thể hữu ích (chúng ta sẽ thảo luận vấn đề này trong “Cam kết nguyên tử và Cam kết hai pha (2PC)” trên trang 354).
- Nếu quá trình máy khách không thành công trong khi thử lại, mọi dữ liệu mà nó đang cố ghi vào cơ sở dữ liệu sẽ bị mất.

## Mức độ cô lập yếu

Nếu hai giao dịch không chạm vào cùng một dữ liệu, chúng có thể được chạy song song một cách an toàn vì không phụ thuộc vào giao dịch nào.  Các vấn đề tương tranh (điều kiện chạy đua) chỉ phát sinh khi một giao dịch đọc dữ liệu được sửa đổi đồng thời bởi một giao dịch khác hoặc khi hai giao dịch cố gắng sửa đổi đồng thời cùng một dữ liệu.

Rất khó tìm ra lỗi đồng thời bằng cách thử nghiệm, vì những lỗi như vậy chỉ được kích hoạt khi bạn không may mắn chọn đúng thời điểm.  Những vấn đề về thời gian như vậy có thể rất hiếm khi xảy ra và thường khó tái hiện.  Tính đồng thời cũng rất khó giải thích, đặc biệt là trong một ứng dụng lớn mà bạn không nhất thiết phải biết đoạn mã nào khác đang truy cập cơ sở dữ liệu.  Việc phát triển ứng dụng đã đủ khó nếu bạn chỉ có một người dùng tại một thời điểm;  việc có nhiều người dùng đồng thời khiến việc này còn khó khăn hơn nhiều vì bất kỳ phần dữ liệu nào cũng có thể thay đổi bất ngờ bất kỳ lúc nào. Vì lý do đó, cơ sở dữ liệu từ lâu đã cố gắng che giấu các vấn đề tương tranh với các nhà phát triển ứng dụng bằng cách cung cấp  *cách ly giao dịch*.  Về lý thuyết, sự cô lập sẽ giúp cuộc sống của bạn dễ dàng hơn bằng cách cho phép bạn giả vờ như không có sự đồng thời nào xảy ra: sự cô lập *có thể tuần tự hóa* có nghĩa là cơ sở dữ liệu đảm bảo rằng các giao dịch có tác dụng tương tự như khi chúng chạy *tuần tự* (tức là, từng giao dịch một, không có bất kỳ sự đồng thời nào). Thật không may, trong thực tế, sự cô lập không đơn giản như vậy. Cách ly có thể tuần tự hóa có chi phí hiệu suất và nhiều cơ sở dữ liệu không muốn trả mức giá đó \[8\].  Do đó, các hệ thống thường sử dụng mức độ cách ly yếu hơn để bảo vệ khỏi *một số* vấn đề tương tranh, nhưng không phải tất cả. Những mức độ cô lập đó khó hiểu hơn nhiều và chúng có thể dẫn đến những lỗi tinh vi, tuy nhiên chúng vẫn được sử dụng trong thực tế \[23\].

Lỗi đồng thời do khả năng cô lập giao dịch yếu không chỉ là vấn đề lý thuyết. Họ đã gây ra tổn thất tiền bạc đáng kể \[24, 25\], khiến các kiểm toán viên tài chính phải điều tra \[26\] và khiến dữ liệu khách hàng bị hỏng \[27\].  Một nhận xét phổ biến về những phát hiện về những vấn đề như vậy là “Hãy sử dụng cơ sở dữ liệu ACID nếu bạn đang xử lý dữ liệu tài chính!” – nhưng điều đó lại sai mục đích. Ngay cả nhiều hệ thống cơ sở dữ liệu quan hệ phổ biến (thường được coi là “ACID”) sử dụng khả năng cách ly yếu, do đó chúng không nhất thiết phải ngăn chặn những lỗi này xảy ra.

Thay vì dựa vào các công cụ một cách mù quáng, chúng ta cần phát triển sự hiểu biết tốt về các loại vấn đề tương tranh đang tồn tại và cách ngăn chặn chúng.  Sau đó, chúng tôi có thể xây dựng các ứng dụng đáng tin cậy và chính xác bằng cách sử dụng các công cụ mà chúng tôi có. Trong phần này, chúng ta sẽ xem xét một số mức cô lập yếu (không thể tuần tự hóa) được sử dụng trong thực tế và thảo luận chi tiết những loại điều kiện chủng tộc nào có thể và không thể xảy ra, để bạn có thể quyết định mức nào phù hợp với ứng dụng của mình.  Sau khi thực hiện xong việc đó, chúng ta sẽ thảo luận chi tiết về khả năng tuần tự hóa (xem “Khả năng tuần tự hóa” trên trang

251). Cuộc thảo luận của chúng ta về mức độ cô lập sẽ không chính thức, sử dụng các ví dụ. Nếu bạn muốn có những định nghĩa và phân tích chặt chẽ về các đặc tính của chúng, bạn có thể tìm thấy chúng trong các tài liệu học thuật \[28, 29, 30\].

## Đã đọc cam kết

Mức độ cô lập giao dịch cơ bản nhất là *đã đọc cam kết*.v Nó đưa ra hai đảm bảo:

1. Khi đọc từ cơ sở dữ liệu, bạn sẽ chỉ thấy dữ liệu đã được cam kết (không có *đọc* *bẩn*).
2. Khi ghi vào cơ sở dữ liệu, bạn sẽ chỉ ghi đè lên dữ liệu đã được cam kết (không *ghi bẩn*).

Hãy thảo luận chi tiết hơn về hai đảm bảo này.

**Không đọc nhầm** Hãy tưởng tượng một giao dịch đã ghi một số dữ liệu vào cơ sở dữ liệu nhưng giao dịch đó vẫn chưa được xác nhận hoặc bị hủy bỏ. Giao dịch khác có thể thấy dữ liệu không được cam kết đó không? Nếu có thì đó được gọi là *đọc sai* \[2\].

Các giao dịch chạy ở mức cô lập đã cam kết đọc phải ngăn chặn việc đọc sai. Điều này có nghĩa là bất kỳ thao tác ghi nào của một giao dịch chỉ hiển thị với người khác khi giao dịch đó được thực hiện (và sau đó tất cả các thao tác ghi của giao dịch đó sẽ hiển thị cùng một lúc). Điều này được minh họa trong Hình 7-4, trong đó người dùng 1 đã đặt *x* = 3, nhưng *get x* của người dùng 2 vẫn trả về giá trị cũ, 2, trong khi người dùng 1 vẫn chưa xác nhận.

![Hình](/img/p256-67.jpg)

*Hình 7-4. Không đọc sai: người dùng 2 chỉ nhìn thấy giá trị mới của x sau khi giao* *dịch của người dùng 1 đã được thực hiện.*

v. Some databases support an even weaker isolation level called *read uncommitted*. It prevents dirty writes, but does not prevent dirty reads.

Có một số lý do tại sao việc ngăn chặn các lần đọc bẩn lại hữu ích:

- Nếu một giao dịch cần cập nhật một số đối tượng, việc đọc bẩn có nghĩa là giao dịch khác có thể thấy một số cập nhật nhưng không thấy các cập nhật khác.  Ví dụ, trong Hình 7-2, người dùng nhìn thấy email mới chưa đọc nhưng không thấy bộ đếm được cập nhật. Đây là một cách đọc email bẩn. Việc xem cơ sở dữ liệu ở trạng thái cập nhật một phần sẽ gây nhầm lẫn cho người dùng và có thể khiến các giao dịch khác đưa ra quyết định không chính xác.
- Nếu một giao dịch bị hủy bỏ, mọi thao tác ghi mà nó thực hiện cần phải được khôi phục lại (như trong Hình 7-3). Nếu cơ sở dữ liệu cho phép đọc sai, điều đó có nghĩa là một giao dịch có thể thấy dữ liệu sau đó được khôi phục lại—tức là dữ liệu này không bao giờ thực sự được cam kết với cơ sở dữ liệu. Lý luận về hậu quả nhanh chóng trở nên khó hiểu.

**Không viết bẩn** Điều gì xảy ra nếu hai giao dịch đồng thời cố gắng cập nhật cùng một đối tượng trong cơ sở dữ liệu?  Chúng tôi không biết việc ghi sẽ diễn ra theo thứ tự nào, nhưng chúng tôi thường cho rằng lần ghi sau sẽ ghi đè lên lần ghi trước đó.

Tuy nhiên, điều gì sẽ xảy ra nếu lần ghi trước đó là một phần của giao dịch chưa được cam kết, do đó lần ghi sau sẽ ghi đè lên một giá trị chưa được cam kết? Đây được gọi là *viết bẩn* \[28\]. Các giao dịch chạy ở mức cô lập đã cam kết đọc phải ngăn chặn việc ghi bẩn, thường bằng cách trì hoãn lần ghi thứ hai cho đến khi giao dịch của lần ghi đầu tiên được thực hiện hoặc bị hủy bỏ.

Bằng cách ngăn chặn việc ghi bẩn, mức cách ly này tránh được một số loại vấn đề tương tranh:

- Nếu các giao dịch cập nhật nhiều đối tượng, việc ghi sai có thể dẫn đến kết quả xấu. Ví dụ, hãy xem Hình 7-5, minh họa một trang web bán xe đã qua sử dụng, trên đó có hai người, Alice và Bob, đang cùng lúc cố gắng mua cùng một chiếc xe. Việc mua ô tô yêu cầu hai lần ghi cơ sở dữ liệu: danh sách trên trang web cần được cập nhật để phản ánh người mua và hóa đơn bán hàng cần được gửi cho người mua. Trong trường hợp Hình 7-5, giao dịch bán hàng được trao cho Bob (vì anh ấy thực hiện cập nhật chiến thắng cho bảng `listings`), nhưng hóa đơn được gửi cho Alice (vì cô ấy thực hiện cập nhật chiến thắng cho bảng `invoices`). Đọc cam kết ngăn ngừa những rủi ro như vậy.
- Tuy nhiên, việc đọc đã cam kết  *không* ngăn cản tình trạng chạy đua giữa hai lần tăng đếm trong Hình 7-1. Trong trường hợp này, lần ghi thứ hai xảy ra sau khi giao dịch đầu tiên được thực hiện, vì vậy đây không phải là lần ghi bẩn. Nó vẫn không chính xác, nhưng vì một lý do khác—trong “Ngăn chặn các bản cập nhật bị mất” ở trang 242, chúng ta sẽ thảo luận cách đảm bảo an toàn cho việc tăng số lượng bộ đếm đó.

![Hình](/img/p258-68.jpg)

*Hình 7-5. Với việc ghi sai, các lần ghi xung đột từ các giao dịch khác nhau có* *thể bị lẫn lộn.*

### Thực hiện cam kết đọc

Đọc cam kết là một mức độ cô lập rất phổ biến.  Đây là cài đặt mặc định trong Oracle 11g, PostgreSQL, SQL Server 2012, MemSQL và nhiều cơ sở dữ liệu khác \[8\].

Thông thường nhất, cơ sở dữ liệu ngăn chặn việc ghi bẩn bằng cách sử dụng khóa cấp hàng: khi một giao dịch muốn sửa đổi một đối tượng cụ thể (hàng hoặc tài liệu), trước tiên nó phải có được khóa trên đối tượng đó. Sau đó nó phải giữ khóa đó cho đến khi giao dịch được thực hiện hoặc bị hủy bỏ.  Chỉ một giao dịch có thể giữ khóa cho bất kỳ đối tượng cụ thể nào;  nếu một giao dịch khác muốn ghi vào cùng một đối tượng, nó phải đợi cho đến khi giao dịch đầu tiên được thực hiện hoặc bị hủy bỏ trước khi có thể lấy được khóa và tiếp tục. Việc khóa này được cơ sở dữ liệu thực hiện tự động ở chế độ cam kết đọc (hoặc mức cách ly mạnh hơn).

Làm cách nào để ngăn chặn việc đọc bẩn?  Một tùy chọn là sử dụng cùng một khóa và yêu cầu bất kỳ giao dịch nào muốn đọc một đối tượng phải lấy khóa trong thời gian ngắn và sau đó giải phóng lại ngay sau khi đọc.  Điều này sẽ đảm bảo rằng việc đọc không thể xảy ra trong khi một đối tượng có giá trị bẩn, không được cam kết (vì trong thời gian đó, khóa sẽ được giữ bởi giao dịch đã thực hiện việc ghi).

Tuy nhiên, cách tiếp cận yêu cầu khóa đọc không hoạt động tốt trong thực tế, vì một giao dịch ghi dài hạn có thể buộc nhiều giao dịch chỉ đọc phải đợi cho đến khi giao dịch dài hạn hoàn thành. Điều này gây tổn hại đến thời gian phản hồi của các giao dịch chỉ đọc và không tốt cho khả năng hoạt động: sự chậm lại ở một phần của ứng dụng có thể gây ra hiệu ứng dây chuyền ở một phần hoàn toàn khác của ứng dụng, do phải chờ khóa.

Vì lý do đó, hầu hết các cơ sở dữ liệuvi ngăn chặn việc đọc sai bằng cách sử dụng phương pháp được minh họa trong Hình 7-4: đối với mọi đối tượng được ghi, cơ sở dữ liệu sẽ ghi nhớ cả giá trị được cam kết cũ và giá trị mới được đặt bởi giao dịch hiện đang giữ khóa ghi. Trong khi giao dịch đang diễn ra, mọi giao dịch khác đọc đối tượng chỉ được cung cấp giá trị cũ.  Chỉ khi giá trị mới được cam kết thì giao dịch mới chuyển sang đọc giá trị mới.

### Cách ly ảnh chụp nhanh và đọc lặp lại

Nếu bạn nhìn một cách hời hợt vào sự cô lập đã cam kết đọc, bạn có thể được tha thứ khi nghĩ rằng nó thực hiện mọi thứ mà một giao dịch cần làm: nó cho phép hủy bỏ (cần thiết cho tính nguyên tử), nó ngăn việc đọc các kết quả chưa hoàn chỉnh của các giao dịch và nó ngăn việc ghi đồng thời bị trộn lẫn. Quả thực, đó là những tính năng hữu ích và sự đảm bảo mạnh mẽ hơn nhiều so với những gì bạn có thể nhận được từ một hệ thống không có giao dịch.

Tuy nhiên, vẫn có nhiều cách khiến bạn có thể gặp lỗi đồng thời khi sử dụng mức cách ly này. Ví dụ, Hình 7-6 minh họa một vấn đề có thể xảy ra với việc cam kết đọc.

![Hình](/img/p259-69.jpg)

*Hìnhngày 7-6. Đọc lệch: Alice quan sát cơ sở dữ liệu ở trạng thái không nhất quánte.*

Giả sử Alice có 1.000 USD tiền tiết kiệm tại ngân hàng, chia thành hai tài khoản, mỗi tài khoản có 500 USD. Bây giờ một giao dịch sẽ chuyển 100 USD từ tài khoản này sang tài khoản khác. Nếu cô ấy không may nhìn vào danh sách số dư tài khoản của mình vào cùng thời điểm giao dịch đó đang được xử lý, cô ấy có thể thấy từng số dư tài khoản một lần trước khi giao dịch đó được xử lý.

vi. At the time of writing, the only mainstream databases that use locks for read committed isolation are IBM DB2 and Microsoft SQL Server in the `read_committed_snapshot=off` configuration \[23, 36\].

khoản thanh toán đến đã đến (với số dư là 500 USD) và tài khoản còn lại sau khi thực hiện chuyển khoản đi (số dư mới là 400 USD). Đối với Alice bây giờ có vẻ như cô ấy chỉ có tổng cộng 900 đô la trong tài khoản của mình - dường như 100 đô la đã biến mất trong không khí.

Sự bất thường này được gọi là  *giá trị đọc không thể lặp lại* hoặc  *giá trị đọc sai lệch*: nếu Alice đọc lại số dư của tài khoản 1 khi kết thúc giao dịch, cô ấy sẽ thấy một giá trị khác ($600) so với giá trị cô ấy thấy trong truy vấn trước đó. Độ lệch đọc được coi là có thể chấp nhận được trong sự cô lập đã cam kết đọc: số dư tài khoản mà Alice thấy thực sự đã được cam kết tại thời điểm cô đọc chúng.

Rất tiếc, thuật ngữ *độ lệch* đã bị quá tải: trước đây chúng tôi đã sử dụng nó theo nghĩa  *khối lượng công việc không cân bằng với các* *điểm nóng* (xem “Khối lượng công việc bị lệch và giảm bớt các điểm nóng” trên trang 205), trong khi ở đây nó có nghĩa là *sự bất thường về* *thời gian*.

Trong trường hợp của Alice, đây không phải là vấn đề lâu dài vì rất có thể cô ấy sẽ thấy số dư tài khoản ổn định nếu cô ấy tải lại trang web ngân hàng trực tuyến vài giây sau đó. Tuy nhiên, một số tình huống không thể chấp nhận được sự không nhất quán tạm thời như vậy:

*Sao lưu* Việc sao lưu yêu cầu tạo một bản sao của toàn bộ cơ sở dữ liệu, việc này có thể mất hàng giờ trên cơ sở dữ liệu lớn.  Trong thời gian quá trình sao lưu đang chạy, việc ghi sẽ tiếp tục được thực hiện vào cơ sở dữ liệu.  Do đó, bạn có thể kết thúc với một số phần của bản sao lưu chứa phiên bản dữ liệu cũ hơn và các phần khác chứa phiên bản mới hơn.  Nếu bạn cần khôi phục từ bản sao lưu như vậy, sự không nhất quán (chẳng hạn như tiền biến mất) sẽ trở thành vĩnh viễn.

*Truy vấn phân tích và kiểm tra tính toàn vẹn* Đôi khi, bạn có thể muốn chạy một truy vấn quét qua phần lớn cơ sở dữ liệu. Những truy vấn như vậy rất phổ biến trong phân tích (xem “Xử lý hoặc phân tích giao dịch?” trên trang 90) hoặc có thể là một phần của kiểm tra tính toàn vẹn định kỳ để đảm bảo mọi thứ đều theo thứ tự (giám sát tình trạng hỏng dữ liệu). Các truy vấn này có thể trả về kết quả vô nghĩa nếu chúng quan sát các phần của cơ sở dữ liệu tại các thời điểm khác nhau.

*Cách ly ảnh chụp nhanh* \[28\] là giải pháp phổ biến nhất cho vấn đề này. Ý tưởng là mỗi giao dịch đọc từ một *ảnh chụp nhanh nhất quán* của cơ sở dữ liệu—nghĩa là giao dịch sẽ nhìn thấy tất cả dữ liệu đã được cam kết trong cơ sở dữ liệu khi bắt đầu giao dịch.  Ngay cả khi dữ liệu sau đó được thay đổi bởi một giao dịch khác, mỗi giao dịch chỉ nhìn thấy dữ liệu cũ từ thời điểm cụ thể đó.

Cách ly ảnh chụp nhanh là một lợi ích cho các truy vấn chỉ đọc, chạy lâu dài như sao lưu và phân tích. Rất khó để suy luận về ý nghĩa của một truy vấn nếu dữ liệu trên đó nó hoạt động đang thay đổi cùng lúc với truy vấn đang thực thi. Khi một giao dịch có thể thấy một ảnh chụp nhanh nhất quán của cơ sở dữ liệu, được cố định tại một thời điểm cụ thể thì điều đó sẽ dễ hiểu hơn nhiều.

Cách ly ảnh chụp nhanh là một tính năng phổ biến: nó được hỗ trợ bởi PostgreSQL, MySQL với công cụ lưu trữ InnoDB, Oracle, SQL Server và các tính năng khác \[23, 31, 32\].

**Thực hiện cách ly ảnh chụp nhanh** Giống như cách ly cam kết đọc, việc triển khai cách ly ảnh chụp nhanh thường sử dụng khóa ghi để ngăn chặn việc ghi sai (xem “Triển khai cam kết đọc” trên trang 236), có nghĩa là một giao dịch thực hiện ghi có thể chặn tiến trình của một giao dịch khác ghi vào cùng một đối tượng. Tuy nhiên, việc đọc không yêu cầu bất kỳ khóa nào. Từ quan điểm hiệu suất, nguyên tắc chính của việc tách biệt ảnh chụp nhanh là *trình đọc không bao giờ chặn người viết và người viết không bao giờ chặn người đọc*. Điều này cho phép cơ sở dữ liệu xử lý các truy vấn đọc trong thời gian dài trên một ảnh chụp nhanh nhất quán cùng lúc với quá trình xử lý ghi bình thường mà không có bất kỳ tranh chấp khóa nào giữa hai truy vấn. Để triển khai cách ly ảnh chụp nhanh, cơ sở dữ liệu sử dụng cơ chế khái quát hóa mà chúng ta đã thấy để ngăn chặn các lần đọc sai trong Hình 7-4. Cơ sở dữ liệu phải có khả năng lưu giữ một số phiên bản cam kết khác nhau của một đối tượng, bởi vì các giao dịch đang diễn ra khác nhau có thể cần xem trạng thái của cơ sở dữ liệu tại các thời điểm khác nhau. Bởi vì nó duy trì nhiều phiên bản của một đối tượng cạnh nhau nên kỹ thuật này được gọi là *điều khiển đồng thời nhiều phiên bản* (MVCC).

Nếu một cơ sở dữ liệu chỉ cần cung cấp cách ly đã cam kết đọc chứ không phải cách ly ảnh chụp nhanh, thì việc giữ hai phiên bản của một đối tượng là đủ: phiên bản đã cam kết và phiên bản bị ghi đè nhưng chưa được cam kết.  Tuy nhiên, các công cụ lưu trữ hỗ trợ cách ly ảnh chụp nhanh cũng thường sử dụng MVCC cho mức cách ly đã cam kết đọc của chúng. Một cách tiếp cận điển hình là cam kết đọc sử dụng một ảnh chụp nhanh riêng biệt cho mỗi truy vấn, trong khi cách ly ảnh chụp nhanh sử dụng cùng một ảnh chụp nhanh cho toàn bộ giao dịch. Hình 7-7 minh họa cách triển khai cách ly ảnh chụp nhanh dựa trên MVCC trong Post-greSQL \[31\] (các cách triển khai khác tương tự). Khi một giao dịch được bắt đầu, nó sẽ được cấp một ID giao dịch duy nhất, luôn tăngvii (`txid`).  Bất cứ khi nào một giao dịch ghi bất kỳ thứ gì vào cơ sở dữ liệu, dữ liệu mà nó ghi sẽ được gắn thẻ ID giao dịch của người viết.

vii. To be precise, transaction IDs are 32-bit integers, so they overflow after approximately 4 billion transac‐ tions. PostgreSQL’s vacuum process performs cleanup which ensures that overflow does not affect the data.

![Hình](/img/p262-70.jpg)

*Hình 7-7. Triển khai cách ly ảnh chụp nhanh bằng cách sử dụng các đối tượng nhiều phiên bản.*

Mỗi hàng trong bảng có trường `created_by`, chứa ID của giao dịch đã chèn hàng này vào bảng. Hơn nữa, mỗi hàng có một trường `deleted_by`, ban đầu trường này trống. Nếu một giao dịch xóa một hàng thì hàng đó không thực sự bị xóa khỏi cơ sở dữ liệu nhưng nó được đánh dấu để xóa bằng cách đặt trường `deleted_by` thành ID của giao dịch yêu cầu xóa. Vào một thời điểm sau đó, khi chắc chắn rằng không giao dịch nào có thể truy cập vào dữ liệu đã bị xóa nữa, quy trình thu gom rác trong cơ sở dữ liệu sẽ xóa bất kỳ hàng nào được đánh dấu để xóa và giải phóng không gian của chúng.

Một bản cập nhật được dịch nội bộ thành xóa và tạo.  Ví dụ: trong Hình 7-7, giao dịch 13 khấu trừ 100 USD từ tài khoản 2, thay đổi số dư từ 500 USD thành 400 USD. Bảng `accounts` hiện tại thực sự chứa hai hàng cho tài khoản 2: một hàng có số dư $500 được đánh dấu là đã xóa bởi giao dịch 13 và một hàng có số dư $400 được tạo bởi giao dịch 13.

**Quy tắc hiển thị để quan sát ảnh chụp nhanh nhất quán** Khi một giao dịch đọc từ cơ sở dữ liệu, ID giao dịch được sử dụng để quyết định đối tượng nào có thể nhìn thấy và đối tượng nào không hiển thị. Bằng cách xác định cẩn thận các quy tắc hiển thị, cơ sở dữ liệu có thể hiển thị ảnh chụp nhanh nhất quán của cơ sở dữ liệu cho ứng dụng. Điều này hoạt động như sau:

1. Khi bắt đầu mỗi giao dịch, cơ sở dữ liệu sẽ lập danh sách tất cả các giao dịch khác đang được thực hiện (chưa được cam kết hoặc bị hủy bỏ) tại thời điểm đó. Bất kỳ ghi chép nào về các giao dịch đó đã được thực hiện đều bị bỏ qua, ngay cả khi các giao dịch đó được thực hiện sau đó.
2. Bất kỳ thao tác ghi nào được thực hiện bởi các giao dịch bị hủy bỏ đều bị bỏ qua.
3. Bất kỳ thao tác ghi nào được thực hiện bởi các giao dịch có ID giao dịch sau này (tức là bắt đầu sau khi giao dịch hiện tại bắt đầu) đều bị bỏ qua, bất kể các giao dịch đó có được thực hiện hay không.
4. Tất cả các thao tác ghi khác đều hiển thị đối với các truy vấn của ứng dụng.

Những quy tắc này áp dụng cho cả việc tạo và xóa đối tượng. Trong Hình 7-7, khi giao dịch 12 đọc từ tài khoản 2, nó thấy số dư 500 USD vì việc xóa số dư 500 USD được thực hiện bởi giao dịch 13 (theo quy tắc 3, giao dịch 12 không thể thấy việc xóa được thực hiện bởi giao dịch 13) và việc tạo số dư 400 USD vẫn chưa được hiển thị (theo quy tắc tương tự).

Đặt cái kháctheo cách này, một vật thể sẽ được nhìn thấy nếu cả hai điều kiện sau đây đều được đáp ứngđúng:

- Tại thời điểm giao dịch của người đọc bắt đầu, giao dịch tạo ra đối tượng đã được cam kết.
- Đối tượng không được đánh dấu để xóa hoặc nếu có thì giao dịch yêu cầu xóa vẫn chưa được thực hiện tại thời điểm giao dịch của người đọc bắt đầu.

Một giao dịch kéo dài có thể tiếp tục sử dụng ảnh chụp nhanh trong một thời gian dài, tiếp tục đọc các giá trị (theo quan điểm của các giao dịch khác) đã bị ghi đè hoặc xóa từ lâu.  Bằng cách không bao giờ cập nhật các giá trị tại chỗ mà thay vào đó tạo một phiên bản mới mỗi khi giá trị được thay đổi, cơ sở dữ liệu có thể cung cấp ảnh chụp nhanh nhất quán trong khi chỉ phát sinh một chi phí nhỏ.

**Cách ly chỉ mục và ảnh chụp nhanh** Các chỉ mục hoạt động như thế nào trong cơ sở dữ liệu nhiều phiên bản? Một tùy chọn là yêu cầu chỉ mục chỉ trỏ đến tất cả các phiên bản của một đối tượng và yêu cầu truy vấn chỉ mục để lọc ra bất kỳ phiên bản đối tượng nào không hiển thị đối với giao dịch hiện tại. Khi việc thu thập rác loại bỏ các phiên bản đối tượng cũ không còn hiển thị đối với bất kỳ giao dịch nào, các mục chỉ mục tương ứng cũng có thể bị xóa.

Trong thực tế, nhiều chi tiết triển khai xác định hiệu suất của việc kiểm soát đồng thời nhiều phiên bản. Ví dụ: PostgreSQL có các tối ưu hóa để tránh cập nhật chỉ mục nếu các phiên bản khác nhau của cùng một đối tượng có thể vừa trên cùng một trang \[31\].

Một cách tiếp cận khác được sử dụng trong CouchDB, Datomic và LMDB. Mặc dù họ cũng sử dụng cây B (xem “B-Trees” trên trang 79), nhưng họ sử dụng biến thể  *chỉ nối* *thêm/sao chép khi ghi* để không ghi đè các trang của cây khi chúng được cập nhật mà thay vào đó tạo một bản sao mới của mỗi trang được sửa đổi. Các trang gốc, cho đến gốc của cây, được sao chép và cập nhật để trỏ tới phiên bản mới của các trang con. Bất kỳ trang nào không bị ảnh hưởng bởi việc ghi thì không cần phải sao chép và không thể thay đổi \[33, 34, 35\]. Với cây B chỉ nối thêm, mỗi giao dịch ghi (hoặc lô giao dịch) sẽ tạo ra một gốc cây B mới và một gốc cụ thể là ảnh chụp nhanh nhất quán của cơ sở dữ liệu tại thời điểm nó được tạo.  Không cần lọc ra các đối tượng dựa trên ID giao dịch vì các lần ghi tiếp theo không thể sửa đổi cây B hiện có; họ chỉ có thể tạo ra rễ cây mới. Tuy nhiên, cách tiếp cận này cũng đòi hỏi một quá trình cơ bản để nén và thu gom rác.

### Lỗi đọc và đặt tên lặp lại

Cách ly ảnh chụp nhanh là mức cách ly hữu ích, đặc biệt đối với các giao dịch chỉ đọc. Tuy nhiên, nhiều cơ sở dữ liệu triển khai nó gọi nó bằng những tên khác nhau. Trong Oracle nó được gọi là *có thể tuần tự hóa*, còn trong PostgreSQL và MySQL nó được gọi là *có thể đọc lặp* *lại* \[23\]. Lý do cho sự nhầm lẫn khi đặt tên này là vì tiêu chuẩn SQL không có khái niệm về cách ly ảnh chụp nhanh, bởi vì tiêu chuẩn này dựa trên định nghĩa về các mức cách ly của System R năm 1975 \[2\] và cách ly ảnh chụp nhanh vẫn chưa được phát minh vào thời điểm đó. Thay vào đó, nó xác định khả năng đọc lặp lại, trông bề ngoài tương tự như cách ly ảnh chụp nhanh.  PostgreSQL và MySQL gọi mức độ cô lập ảnh chụp nhanh của họ là có thể đọc lặp lại vì nó đáp ứng các yêu cầu của tiêu chuẩn và vì vậy họ có thể yêu cầu tuân thủ các tiêu chuẩn.

Thật không may, định nghĩa về mức cô lập của tiêu chuẩn SQL có sai sót—nó mơ hồ, không chính xác và không độc lập với việc triển khai như một tiêu chuẩn lẽ ra phải có \[28\]. Mặc dù một số cơ sở dữ liệu triển khai tính năng đọc lặp lại, vẫn có sự khác biệt lớn về sự đảm bảo mà chúng thực sự cung cấp, mặc dù bề ngoài đã được tiêu chuẩn hóa \[23\]. Đã có một định nghĩa chính thức về việc đọc lặp lại trong tài liệu nghiên cứu \[29, 30\], nhưng hầu hết các cách triển khai đều không đáp ứng được định nghĩa chính thức đó. Và trên hết, IBM DB2 sử dụng “đọc lặp lại” để đề cập đến khả năng tuần tự hóa \[8\]. Kết quả là không ai thực sự biết việc đọc lặp lại có nghĩa là gì.

### Ngăn chặn cập nhật bị mất

Các mức độ cách ly nhanh và cam kết đọc mà chúng ta đã thảo luận cho đến nay chủ yếu là về sự đảm bảo về những gì giao dịch chỉ đọc có thể thấy khi có hoạt động ghi đồng thời. Chúng tôi hầu như đã bỏ qua vấn đề hai giao dịch được ghi đồng thời—chúng tôi chỉ thảo luận về việc ghi bẩn (xem “Không ghi bẩn” trên trang 235), một loại xung đột ghi-ghi cụ thể có thể xảy ra.

Có một số loại xung đột thú vị khác có thể xảy ra giữa các giao dịch được viết đồng thời. Nổi tiếng nhất trong số này là vấn đề *mất cập nhật*, được minh họa trong Hình 7-1 với ví dụ về hai lần tăng bộ đếm đồng thời.

Sự cố mất cập nhật có thể xảy ra nếu ứng dụng đọc một số giá trị từ cơ sở dữ liệu, sửa đổi nó và ghi lại giá trị đã sửa đổi ( *chu trình đọc-sửa-ghi*).  Nếu hai giao dịch thực hiện điều này đồng thời, một trong các sửa đổi có thể bị mất vì lần ghi thứ hai không bao gồm sửa đổi đầu tiên. (Đôi khi chúng tôi nói rằng việc viết sau  *ghi đè* thì việc ghi trước đó.) Mẫu này xảy ra trong nhiều tình huống khác nhau:

- Tăng bộ đếm hoặc cập nhật số dư tài khoản (yêu cầu đọc giá trị hiện tại, tính giá trị mới và ghi lại giá trị đã cập nhật)
- Thực hiện thay đổi cục bộ thành giá trị phức tạp, ví dụ: thêm một phần tử vào danh sách trong tài liệu JSON (yêu cầu phân tích cú pháp tài liệu, thực hiện thay đổi và viết lại tài liệu đã sửa đổi)
- Hai người dùng chỉnh sửa trang wiki cùng lúc, trong đó mỗi người dùng lưu các thay đổi của mình bằng cách gửi toàn bộ nội dung trang đến máy chủ, ghi đè mọi thứ hiện có trong cơ sở dữ liệu

Bởi vì đây là một vấn đề phổ biến nên nhiều giải pháp đã được phát triển.

**Hoạt động ghi nguyên tử** Nhiều cơ sở dữ liệu cung cấp các hoạt động cập nhật nguyên tử, giúp loại bỏ nhu cầu thực hiện các chu trình đọc-sửa-ghi trong mã ứng dụng. Chúng thường là giải pháp tốt nhất nếu mã của bạn có thể được thể hiện dưới dạng các hoạt động đó. Ví dụ: hướng dẫn sau đây an toàn đồng thời trong hầu hết các cơ sở dữ liệu quan hệ:

```
UPDATE counters SET value = value + 1 WHERE key = 'foo';
```

Tương tự, cơ sở dữ liệu tài liệu như MongoDB cung cấp các hoạt động nguyên tử để thực hiện sửa đổi cục bộ cho một phần của tài liệu JSON và Redis cung cấp các hoạt động nguyên tử để sửa đổi cấu trúc dữ liệu như hàng đợi ưu tiên.  Không phải tất cả các thao tác viết đều có thể được biểu diễn dễ dàng dưới dạng các phép toán nguyên tử—ví dụ: cập nhật lên trang wiki liên quan đến việc chỉnh sửa văn bản tùy ýviii—nhưng trong các tình huống có thể sử dụng các phép toán nguyên tử, chúng thường là lựa chọn tốt nhất. Các hoạt động nguyên tử thường được thực hiện bằng cách khóa độc quyền đối tượng khi nó được đọc để không giao dịch nào khác có thể đọc được cho đến khi cập nhật xong.

viii. It is possible, albeit fairly complicated, to express the editing of a text document as a stream of atomic mutations. See “Automatic Conflict Resolution” on page 174 for some pointers.

áp dụng.  Kỹ thuật này đôi khi được gọi là  *tính ổn định của con trỏ* \[36, 37\].  Một tùy chọn khác là chỉ cần buộc tất cả các hoạt động nguyên tử được thực hiện trên một luồng duy nhất.

Thật không may, các khung ánh xạ quan hệ-đối tượng khiến việc vô tình viết mã thực hiện các chu trình đọc-sửa-ghi không an toàn thay vì sử dụng các hoạt động nguyên tử do cơ sở dữ liệu cung cấp \[38\] trở nên dễ dàng. Đó không phải là vấn đề nếu bạn biết mình đang làm gì, nhưng nó có thể là nguồn gốc của các lỗi tinh vi mà việc kiểm tra khó tìm ra.

### Khóa rõ ràng

Một tùy chọn khác để ngăn chặn các bản cập nhật bị mất, nếu các hoạt động nguyên tử tích hợp sẵn của cơ sở dữ liệu không cung cấp chức năng cần thiết, là ứng dụng sẽ khóa rõ ràng các đối tượng sắp được cập nhật.  Sau đó, ứng dụng có thể thực hiện chu trình đọc-sửa-ghi và nếu bất kỳ giao dịch nào khác cố gắng đọc đồng thời cùng một đối tượng, nó buộc phải đợi cho đến khi chu trình đọc-sửa-ghi đầu tiên hoàn tất.

Ví dụ: hãy xem xét một trò chơi nhiều người chơi trong đó nhiều người chơi có thể di chuyển cùng một hình cùng một lúc.  Trong trường hợp này, một thao tác nguyên tử có thể không đủ vì ứng dụng cũng cần đảm bảo rằng nước đi của người chơi tuân thủ các quy tắc của trò chơi, bao gồm một số logic mà bạn không thể triển khai một cách hợp lý dưới dạng truy vấn cơ sở dữ liệu.  Thay vào đó, bạn có thể sử dụng khóa để ngăn hai người chơi đồng thời di chuyển cùng một quân cờ, như minh họa trong Ví dụ 7-1.

*Ví dụ 7-1. Khóa các hàng một cách rõ ràng để tránh bị mất cập nhật*

```
BEGIN TRANSACTION;
```

```
SELECT * FROM figures
  WHERE name = 'robot' AND game_id = 222
  FOR UPDATE;
```

```
-- Check whether move is valid, then update the position
-- of the piece that was returned by the previous SELECT.
UPDATE figures SET position = 'c4' WHERE id = 1234;
```

```
COMMIT;
```

Mệnh đề `FOR UPDATE` chỉ ra rằng cơ sở dữ liệu sẽ khóa tất cả các hàng được truy vấn này trả về.

Điều này hiệu quả, nhưng để làm đúng, bạn cần suy nghĩ cẩn thận về logic ứng dụng của mình.  Bạn rất dễ quên thêm khóa cần thiết vào đâu đó trong mã và do đó đưa ra điều kiện tương tranh.

**Tự động phát hiện các bản cập nhật bị mất** Hoạt động và khóa nguyên tử là cách ngăn chặn các bản cập nhật bị mất bằng cách buộc các chu trình đọc-sửa-ghi diễn ra tuần tự. Một cách khác là cho phép chúng thực thi song song và nếu người quản lý giao dịch phát hiện bản cập nhật bị mất, hãy hủy bỏ giao dịch và buộc nó thử lại chu trình đọc-sửa-ghi.

Ưu điểm của phương pháp này là cơ sở dữ liệu có thể thực hiện việc kiểm tra này một cách hiệu quả khi kết hợp với tính năng cách ly ảnh chụp nhanh.  Thật vậy, mức độ đọc lặp lại của PostgreSQL, khả năng tuần tự hóa của Oracle và mức cách ly ảnh chụp nhanh của SQL Server sẽ tự động phát hiện khi xảy ra một bản cập nhật bị mất và hủy bỏ giao dịch vi phạm.  Tuy nhiên, quá trình đọc lặp lại của MySQL/InnoDB không phát hiện các bản cập nhật bị mất \[23\].  Một số tác giả \[28, 30\] lập luận rằng cơ sở dữ liệu phải ngăn chặn các bản cập nhật bị mất để đủ điều kiện cung cấp cách ly ảnh chụp nhanh, vì vậy MySQL không cung cấp cách ly ảnh chụp nhanh theo định nghĩa này.

Phát hiện bản cập nhật bị mất là một tính năng tuyệt vời vì nó không yêu cầu mã ứng dụng để sử dụng bất kỳ tính năng cơ sở dữ liệu đặc biệt nào—bạn có thể quên sử dụng khóa hoặc thao tác nguyên tử và do đó gây ra lỗi, nhưng việc phát hiện bản cập nhật bị mất sẽ tự động diễn ra và do đó ít xảy ra lỗi hơn.

### So sánh và đặt

Trong cơ sở dữ liệu không cung cấp giao dịch, đôi khi bạn tìm thấy thao tác so sánh và thiết lập nguyên tử (đã đề cập trước đó trong “Ghi một đối tượng” ở trang 230). Mục đích của thao tác này là để tránh mất các bản cập nhật bằng cách chỉ cho phép cập nhật nếu giá trị không thay đổi kể từ lần cuối bạn đọc nó. Nếu giá trị hiện tại không khớp với những gì bạn đã đọc trước đó thì bản cập nhật sẽ không có hiệu lực và bạn phải thử lại chu trình đọc-sửa-ghi.

Ví dụ: để ngăn hai người dùng đồng thời cập nhật cùng một trang wiki, bạn có thể thử điều gì đó như thế này, hy vọng việc cập nhật chỉ diễn ra nếu nội dung của trang không thay đổi kể từ khi người dùng bắt đầu chỉnh sửa nó:

```
-- This may or may not be safe, depending on the database implementation
UPDATE wiki_pages SET content = 'new content'
  WHERE id = 1234 AND content = 'old content';
```

Nếu nội dung đã thay đổi và không còn khớp `'old content'` thì bản cập nhật này sẽ không có hiệu lực nên bạn cần kiểm tra xem bản cập nhật đó có hiệu lực hay không và thử lại nếu cần. Tuy nhiên, nếu cơ sở dữ liệu cho phép mệnh đề `WHERE` đọc từ một ảnh chụp nhanh cũ thì câu lệnh này có thể không ngăn được việc mất các bản cập nhật vì điều kiện có thể đúng ngay cả khi một hoạt động ghi đồng thời khác đang diễn ra.  Kiểm tra xem hoạt động so sánh và thiết lập cơ sở dữ liệu của bạn có an toàn hay không trước khi dựa vào nó.

**Giải quyết và nhân rộng xung đột** Trong cơ sở dữ liệu được sao chép (xem Chương 5), việc ngăn chặn các bản cập nhật bị mất có một khía cạnh khác: vì chúng có các bản sao dữ liệu trên nhiều nút và dữ liệu có thể được sửa đổi đồng thời trên các nút khác nhau, nên cần thực hiện một số bước bổ sung để ngăn chặn các bản cập nhật bị mất.

Các hoạt động khóa và so sánh và thiết lập giả định rằng có một bản sao dữ liệu cập nhật duy nhất.  Tuy nhiên, cơ sở dữ liệu có bản sao nhiều đầu mối hoặc không có đầu mối thường cho phép một số lần ghi diễn ra đồng thời và sao chép chúng không đồng bộ, do đó, chúng không thể đảm bảo rằng có một bản sao dữ liệu cập nhật duy nhất. Do đó, các kỹ thuật dựa trên khóa hoặc so sánh và đặt không áp dụng được trong bối cảnh này. (Chúng ta sẽ xem lại vấn đề này chi tiết hơn trong phần “Tính tuyến tính hóa” ở trang 324.) Thay vào đó, như đã thảo luận trong “Phát hiện các bản ghi đồng thời” trên trang 184, một cách tiếp cận phổ biến trong các cơ sở dữ liệu được sao chép như vậy là cho phép ghi đồng thời để tạo ra một số phiên bản xung đột của một giá trị (còn được gọi là *anh chị em*) và sử dụng mã ứng dụng hoặc cấu trúc dữ liệu đặc biệt để giải quyết và hợp nhất các phiên bản này sau khi thực tế. Các phép toán nguyên tử có thể hoạt động tốt trong bối cảnh được sao chép, đặc biệt nếu chúng có tính giao hoán (tức là bạn có thể áp dụng chúng theo thứ tự khác trên các bản sao khác nhau và vẫn nhận được kết quả tương tự). Ví dụ: tăng bộ đếm hoặc thêm một phần tử vào tập hợp là các phép toán giao hoán.  Đó là ý tưởng đằng sau các kiểu dữ liệu Riak 2.0, giúp ngăn chặn việc mất các bản cập nhật trên các bản sao. Khi một giá trị được cập nhật đồng thời bởi các máy khách khác nhau, Riak sẽ tự động hợp nhất các bản cập nhật lại với nhau theo cách mà không có bản cập nhật nào bị mất \[39\]. Mặt khác, phương pháp giải quyết xung đột *lần ghi cuối cùng* (LWW) dễ bị mất các bản cập nhật, như đã thảo luận trong “Chiến thắng lần ghi cuối cùng (loại bỏ lần ghi đồng thời)” trên trang 186. Thật không may, LWW là mặc định trong nhiều cơ sở dữ liệu được sao chép. **Viết Skew và Phantoms** Trong các phần trước chúng ta đã thấy *ghi bẩn* và *mất cập nhật*, hai loại điều kiện chạy đua có thể xảy ra khi các giao dịch khác nhau cố gắng ghi đồng thời vào cùng một đối tượng. Để tránh làm hỏng dữ liệu, các điều kiện tương tranh đó cần phải được ngăn chặn—tự động bằng cơ sở dữ liệu hoặc bằng các biện pháp bảo vệ thủ công như sử dụng khóa hoặc thao tác ghi nguyên tử.

Tuy nhiên, đó chưa phải là phần cuối của danh sách các điều kiện chạy đua tiềm ẩn có thể xảy ra giữa các lần ghi đồng thời.  Trong phần này chúng ta sẽ thấy một số ví dụ tinh vi hơn về xung đột.

Để bắt đầu, hãy tưởng tượng ví dụ này: bạn đang viết đơn đăng ký để các bác sĩ quản lý ca trực của họ tại bệnh viện. Bệnh viện thường cố gắng có nhiều bác sĩ trực cùng một lúc, nhưng nhất thiết phải có ít nhất một bác sĩ trực. bác sĩ có thể bỏ ca làm việc của họ (ví dụ: nếu bản thân họ bị ốm), miễn là có ít nhất một đồng nghiệp trực trong ca đó \[40, 41\].

Bây giờ hãy tưởng tượng Alice và Bob là hai bác sĩ trực cho một ca cụ thể. Cả hai đều cảm thấy không khỏe nên cả hai quyết định xin nghỉ phép.  Thật không may, họ tình cờ bấm vào nút để tắt cuộc gọi gần như cùng một lúc. Điều gì xảy ra tiếp theo được minh họa trong Hình 7-8.

![Hình](/img/p269-71.jpg)

*Hình 7-8. Ví dụ về viết sai gây ra lỗi ứng dụng.*

Trong mỗi giao dịch, trước tiên ứng dụng của bạn sẽ kiểm tra xem có hai bác sĩ trở lên hiện đang trực hay không; nếu có, nó cho rằng việc một bác sĩ ngừng cuộc gọi là an toàn. Vì cơ sở dữ liệu đang sử dụng cách ly ảnh chụp nhanh nên cả hai lần kiểm tra đều trả về `2`, do đó cả hai giao dịch đều chuyển sang giai đoạn tiếp theo. Alice cập nhật hồ sơ của chính mình để ngừng cuộc gọi và Bob cũng cập nhật hồ sơ của chính mình.  Cả hai giao dịch đều cam kết và hiện tại không có bác sĩ nào trực. Yêu cầu của bạn về việc có ít nhất một bác sĩ trực đã bị vi phạm.

### Đặc điểm viết nghiêng

Sự bất thường này được gọi là  *viết lệch* \[28\].  Đây không phải là một bản ghi bẩn hay một bản cập nhật bị mất, bởi vì hai giao dịch đang cập nhật hai đối tượng khác nhau (tương ứng là các bản ghi cuộc gọi của Alice và Bob). Xung đột đã xảy ra ở đây ít rõ ràng hơn, nhưng đó chắc chắn là một điều kiện chạy đua: nếu hai giao dịch chạy lần lượt thì giao dịch thứ hai sẽ diễn ra.

bác sĩ sẽ bị ngăn cản việc tắt cuộc gọi. Hành vi bất thường chỉ có thể xảy ra do các giao dịch diễn ra đồng thời.

Bạn có thể coi viết nghiêng như một sự khái quát hóa của vấn đề cập nhật bị mất. Lỗi ghi có thể xảy ra nếu hai giao dịch đọc cùng một đối tượng, sau đó cập nhật một số đối tượng đó (các giao dịch khác nhau có thể cập nhật các đối tượng khác nhau). Trong trường hợp đặc biệt khi các giao dịch khác nhau cập nhật cùng một đối tượng, bạn sẽ gặp phải tình trạng ghi sai hoặc bị mất cập nhật (tùy thuộc vào thời gian).

Chúng tôi thấy rằng có nhiều cách khác nhau để ngăn chặn các bản cập nhật bị mất. Với tính năng ghi nghiêng, các tùy chọn của chúng tôi bị hạn chế hơn:

- Các thao tác đối tượng đơn nguyên tử không giúp ích gì vì có nhiều đối tượng liên quan.
- Rất tiếc, tính năng tự động phát hiện các bản cập nhật bị mất mà bạn tìm thấy trong một số triển khai cách ly ảnh chụp nhanh cũng không giúp ích gì: độ lệch ghi không được phát hiện tự động trong chế độ đọc lặp lại của PostgreSQL, chế độ đọc lặp lại của MySQL/InnoDB, cấp độ tuần tự hóa của Oracle hoặc cấp độ cách ly ảnh chụp nhanh của SQL Server \[23\].  Việc tự động ngăn chặn tình trạng lệch ghi đòi hỏi phải có sự cách ly có thể tuần tự hóa thực sự (xem “Khả năng tuần tự hóa” trên trang 251).
- Một số cơ sở dữ liệu cho phép bạn định cấu hình các ràng buộc, sau đó được cơ sở dữ liệu thực thi (ví dụ: tính duy nhất, ràng buộc khóa ngoại hoặc hạn chế đối với một giá trị cụ thể). Tuy nhiên, để xác định rằng ít nhất một bác sĩ phải trực, bạn sẽ cần một ràng buộc liên quan đến nhiều đối tượng.  Hầu hết các cơ sở dữ liệu không có hỗ trợ tích hợp cho các ràng buộc như vậy, nhưng bạn có thể triển khai chúng bằng trình kích hoạt hoặc chế độ xem cụ thể hóa, tùy thuộc vào cơ sở dữ liệu \[42\].
- Nếu bạn không thể sử dụng mức cô lập có thể tuần tự hóa thì tùy chọn tốt thứ hai trong trường hợp này có thể là khóa rõ ràng các hàng mà giao dịch phụ thuộc vào. Trong ví dụ về bác sĩ, bạn có thể viết như sau:

```
BEGIN TRANSACTION;
```

```
SELECT * FROM doctors
  WHERE on_call = true
  AND shift_id = 1234 FOR UPDATE;
```

```
UPDATE doctors
  SET on_call = false
  WHERE name = 'Alice'
  AND shift_id = 1234;
```

```
COMMIT;
```

Như trước đây, `FOR UPDATE` yêu cầu cơ sở dữ liệu khóa tất cả các hàng được truy vấn này trả về.

### Thêm ví dụ về viết nghiêng

Viết lệch lúc đầu có vẻ như là một vấn đề bí truyền, nhưng khi bạn nhận thức được nó, bạn có thể nhận thấy nhiều tình huống hơn mà nó có thể xảy ra. Dưới đây là một số ví dụ khác:

*Hệ thống đặt phòng họp* Giả sử bạn muốn thực thi rằng không thể có hai lượt đặt chỗ cho cùng một phòng họp cùng một lúc \[43\]. Khi ai đó muốn đặt chỗ, trước tiên bạn hãy kiểm tra xem có bất kỳ lượt đặt chỗ xung đột nào không (tức là các lượt đặt phòng cho cùng một phòng có khoảng thời gian trùng lặp) và nếu không tìm thấy, bạn sẽ tạo cuộc họp (xem Ví dụ 7-2).ix

*Ví dụ 7-2. Hệ thống đặt phòng họp cố gắng tránh đặt phòng đôi (không an* *toàn khi cách ly ảnh chụp nhanh)*

```
BEGIN TRANSACTION;
```

```
-- Check for any existing bookings that overlap with the period of noon-1pm
SELECT COUNT(*) FROM bookings
  WHERE room_id = 123 AND
    end_time > '2015-01-01 12:00' AND start_time < '2015-01-01 13:00';
```

```
-- If the previous query returned zero:
INSERT INTO bookings
  (room_id, start_time, end_time, user_id)
  VALUES (123, '2015-01-01 12:00', '2015-01-01 13:00', 666);
```

```
COMMIT;
```

Thật không may, tính năng cách ly ảnh chụp nhanh không ngăn người dùng khác đồng thời chèn một cuộc họp xung đột. Để đảm bảo bạn sẽ không gặp phải xung đột về lịch trình, một lần nữa bạn cần có sự cách ly có thể tuần tự hóa.

*Trò chơi nhiều người chơi* Trong Ví dụ 7-1, chúng tôi đã sử dụng khóa để tránh bị mất cập nhật (nghĩa là đảm bảo rằng hai người chơi không thể di chuyển cùng một hình cùng một lúc). Tuy nhiên, khóa không ngăn người chơi di chuyển hai hình khác nhau đến cùng một vị trí trên bảng hoặc có khả năng thực hiện một số động tác khác vi phạm luật chơi. Tùy thuộc vào loại quy tắc bạn đang thực thi, bạn có thể sử dụng một ràng buộc duy nhất, nhưng nếu không thì bạn rất dễ viết sai.

ix. In PostgreSQL you can do this more elegantly using range types, but they are not widely supported in other databases.

*Xác nhận tên người dùng* Trên trang web nơi mỗi người dùng có một tên người dùng duy nhất, hai người dùng có thể cố gắng tạo tài khoản có cùng tên người dùng cùng một lúc. Bạn có thể sử dụng giao dịch để kiểm tra xem tên đó có được sử dụng hay không và nếu không, hãy tạo một tài khoản với tên đó. Tuy nhiên, giống như trong các ví dụ trước, điều đó không an toàn khi bị cô lập bởi ảnh chụp nhanh. May mắn thay, ở đây có một ràng buộc duy nhất là một giải pháp đơn giản (giao dịch thứ hai cố gắng đăng ký tên người dùng sẽ bị hủy do vi phạm ràng buộc). *Ngăn chặn chi tiêu gấp đôi* Một dịch vụ cho phép người dùng tiêu tiền hoặc điểm cần kiểm tra xem người dùng có chi tiêu nhiều hơn số tiền họ có hay không. Bạn có thể thực hiện điều này bằng cách chèn một mục chi tiêu dự kiến vào tài khoản của người dùng, liệt kê tất cả các mục trong tài khoản và kiểm tra xem tổng đó có dương hay không \[44\]. Với sai lệch ghi, có thể xảy ra trường hợp hai mục chi tiêu được chèn đồng thời khiến số dư trở nên âm nhưng không giao dịch nào nhận thấy giao dịch kia.

**Bóng ma gây ra hiện tượng ghi lệch** Tất cả các ví dụ này đều theo một mẫu tương tự:

1. Truy vấn `SELECT` kiểm tra xem một số yêu cầu có được thỏa mãn hay không bằng cách tìm kiếm các hàng phù hợp với một số điều kiện tìm kiếm (có ít nhất hai bác sĩ đang trực, không có đặt phòng nào hiện có cho phòng đó vào thời điểm đó, vị trí trên bảng chưa có số khác trên đó, tên người dùng chưa được sử dụng, vẫn còn tiền trong tài khoản).
2. Tùy thuộc vào kết quả của truy vấn đầu tiên, mã ứng dụng sẽ quyết định cách tiếp tục (có thể tiếp tục thao tác hoặc có thể báo lỗi cho người dùng và hủy bỏ).
3. Nếu ứng dụng quyết định tiếp tục, nó sẽ ghi (`INSERT`, `UPDATE` hoặc `DELETE`) vào cơ sở dữ liệu và thực hiện giao dịch.

Tác dụng của việc ghi này làm thay đổi điều kiện tiên quyết của quyết định ở bước 2. Nói cách khác, nếu bạn lặp lại truy vấn `SELECT` từ bước 1 sau khi thực hiện ghi, bạn sẽ nhận được một kết quả khác, vì thao tác ghi đã thay đổi tập hợp các hàng khớp với điều kiện tìm kiếm (hiện có ít bác sĩ trực hơn, phòng họp hiện đã được đặt trước cho thời điểm đó, vị trí trên bảng hiện được đảm nhận bởi nhân vật đã được di chuyển, tên người dùng hiện đã được sử dụng, hiện có ít tiền hơn trong tài khoản).

Các bước có thể xảy ra theo thứ tự khác. Ví dụ: trước tiên bạn có thể thực hiện ghi, sau đó là truy vấn `SELECT` và cuối cùng quyết định nên hủy bỏ hay cam kết dựa trên kết quả của truy vấn.

Trong trường hợp ví dụ về bác sĩ đang gọi, hàng được sửa đổi ở bước 3 là một trong những hàng được trả về ở bước 1, vì vậy chúng ta có thể thực hiện giao dịch an toàn và tránh ghi sai bằng cách khóa các hàng ở bước 1 (`SELECT FOR UPDATE`).  Tuy nhiên, bốn ví dụ còn lại thì khác: chúng kiểm tra sự *sự vắng mặt* của các hàng khớp với một số điều kiện tìm kiếm và viết *thêm* một hàng khớp với điều kiện tương tự. Nếu truy vấn ở bước 1 không trả về bất kỳ hàng nào thì `SELECT FOR UPDATE` không thể đính kèm khóa vào bất kỳ hàng nào. Hiệu ứng này, trong đó việc ghi vào một giao dịch sẽ thay đổi kết quả của truy vấn tìm kiếm trong một giao dịch khác, được gọi là *ảo* \[3\]. Tính năng tách biệt ảnh chụp nhanh sẽ tránh được các ảo ảnh trong các truy vấn chỉ đọc, nhưng trong các giao dịch đọc-ghi như các ví dụ chúng ta đã thảo luận, các ảo ảnh có thể dẫn đến các trường hợp đặc biệt phức tạp về sai lệch ghi.

**Hiện thực hóa xung đột** Nếu vấn đề của các bóng ma là không có đối tượng nào để chúng ta có thể gắn ổ khóa vào, có lẽ chúng ta có thể đưa một đối tượng khóa vào cơ sở dữ liệu một cách giả tạo? Ví dụ: trong trường hợp đặt phòng họp, bạn có thể tưởng tượng việc tạo một bảng gồm các khoảng thời gian và phòng. Mỗi hàng trong bảng này tương ứng với một phòng cụ thể trong một khoảng thời gian cụ thể (ví dụ: 15 phút).  Bạn tạo trước các hàng cho tất cả các tổ hợp phòng và khoảng thời gian có thể có, ví dụ: trong sáu tháng tới. Bây giờ, giao dịch muốn tạo đặt phòng có thể khóa (`SELECT FOR UPDATE`) các hàng trong bảng tương ứng với phòng và khoảng thời gian mong muốn. Sau khi có được khóa, nó có thể kiểm tra các đăng ký chồng chéo và chèn một đăng ký mới như trước. Lưu ý rằng bảng bổ sung không được sử dụng để lưu trữ thông tin về đặt phòng—nó hoàn toàn là một tập hợp các khóa được sử dụng để ngăn việc sửa đổi đồng thời các đặt phòng trên cùng một phòng và trong khoảng thời gian.

Cách tiếp cận này được gọi là *hiện thực hóa các xung đột*, bởi vì nó lấy một ảo ảnh và biến nó thành một xung đột khóa trên một tập hợp các hàng cụ thể tồn tại trong cơ sở dữ liệu \[11\]. Thật không may, việc tìm ra cách giải quyết xung đột có thể khó khăn và dễ xảy ra lỗi, đồng thời thật tệ khi để cơ chế kiểm soát đồng thời rò rỉ vào mô hình dữ liệu ứng dụng. Vì những lý do đó, việc hiện thực hóa xung đột nên được coi là biện pháp cuối cùng nếu không có giải pháp thay thế nào khác. Mức cô lập có thể tuần tự hóa được ưu tiên hơn nhiều trong hầu hết các trường hợp. **Serializability** Trong chương này chúng ta đã thấy một số ví dụ về các giao dịch có xu hướng xảy ra tình trạng cạnh tranh. Một số điều kiện tương tranh bị ngăn chặn bởi các mức cách ly đọc cam kết và ảnh chụp nhanh, nhưng một số khác thì không.  Chúng tôi đã gặp phải một số ví dụ đặc biệt phức tạp về viết nghiêng và ảo. Đó là một tình huống đáng buồn:

- Mức độ cô lập khó hiểu và được triển khai không nhất quán trong các cơ sở dữ liệu khác nhau (ví dụ: ý nghĩa của “đọc lặp lại” thay đổi đáng kể).
- Nếu bạn xem mã ứng dụng của mình, thật khó để biết liệu có an toàn khi chạy ở một mức cách ly cụ thể hay không—đặc biệt là trong một ứng dụng lớn, nơi bạn có thể không nhận thức được tất cả những điều có thể xảy ra đồng thời.
- Không có công cụ tốt nào có thể giúp chúng tôi phát hiện tình trạng chủng tộc.  Về nguyên tắc, phân tích tĩnh có thể hữu ích \[26\], nhưng các kỹ thuật nghiên cứu vẫn chưa được ứng dụng thực tế.  Việc kiểm tra các vấn đề tương tranh rất khó vì chúng thường không mang tính quyết định—các vấn đề chỉ xảy ra nếu bạn không may mắn về thời điểm. Đây không phải là vấn đề mới – nó đã xảy ra từ những năm 1970, khi mức cách ly yếu lần đầu tiên được đưa ra \[2\]. Từ trước đến nay, câu trả lời từ các nhà nghiên cứu rất đơn giản: sử dụng cách ly *có thể tuần tự hóa*!

Cách ly có thể tuần tự hóa thường được coi là mức cách ly mạnh nhất. Nó đảm bảo rằng mặc dù các giao dịch có thể được thực hiện song song nhưng kết quả cuối cùng vẫn giống như khi chúng thực hiện từng giao dịch một, *tuần tự* mà không có bất kỳ sự đồng thời nào. Do đó, cơ sở dữ liệu đảm bảo rằng nếu các giao dịch hoạt động chính xác khi chạy riêng lẻ thì chúng sẽ tiếp tục đúng khi chạy đồng thời—nói cách khác, cơ sở dữ liệu sẽ ngăn chặn *tất cả* các điều kiện chạy đua có thể xảy ra.

Nhưng nếu cách ly có thể tuần tự hóa tốt hơn nhiều so với mớ hỗn độn của các mức cô lập yếu, thì tại sao mọi người không sử dụng nó?  Để trả lời câu hỏi này, chúng ta cần xem xét các tùy chọn để triển khai khả năng tuần tự hóa và cách chúng hoạt động. Hầu hết các cơ sở dữ liệu cung cấp khả năng tuần tự hóa ngày nay đều sử dụng một trong ba kỹ thuật mà chúng ta sẽ khám phá trong phần còn lại của chương này:

- Thực hiện các giao dịch theo nghĩa đen theo thứ tự nối tiếp (xem “Thực thi nối tiếp thực tế” trên trang 252)
- Khóa hai pha (xem “Khóa hai pha (2PL)” trên trang 257), trong nhiều thập kỷ là lựa chọn khả thi duy nhất
- Các kỹ thuật kiểm soát tương tranh lạc quan như cách ly ảnh chụp nhanh có thể tuần tự hóa (xem “Cách ly ảnh chụp nhanh có thể tuần tự hóa (SSI)” trên trang 261) Hiện tại, chúng ta sẽ thảo luận về các kỹ thuật này chủ yếu trong bối cảnh cơ sở dữ liệu một nút; trong Chương 9, chúng ta sẽ xem xét cách khái quát chúng cho các giao dịch liên quan đến nhiều nút trong hệ thống phân tán.

### Thực thi nối tiếp thực tế

Cách đơn giản nhất để tránh các vấn đề tương tranh là loại bỏ hoàn toàn sự tương tranh: chỉ thực hiện một giao dịch tại một thời điểm, theo thứ tự nối tiếp, trên một luồng duy nhất. Bằng cách đó, chúng tôi hoàn toàn tránh được vấn đề phát hiện và ngăn ngừa xung đột giữa các giao dịch: sự cô lập kết quả theo định nghĩa là có thể tuần tự hóa.

Mặc dù đây có vẻ là một ý tưởng hiển nhiên, nhưng các nhà thiết kế cơ sở dữ liệu chỉ mới gần đây—khoảng năm 2007—đã quyết định rằng vòng lặp đơn luồng để thực hiện các giao dịch là khả thi \[45\].  Nếu tính đồng thời đa luồng được coi là cần thiết để đạt được hiệu suất tốt trong suốt 30 năm trước, thì điều gì đã thay đổi để khiến khả năng thực thi đơn luồng trở nên khả thi?

Hai sự phát triển đã gây ra sự suy nghĩ lại này:

- RAM trở nên đủ rẻ để đối với nhiều trường hợp sử dụng, giờ đây việc giữ toàn bộ tập dữ liệu đang hoạt động trong bộ nhớ là khả thi (xem “Giữ mọi thứ trong bộ nhớ” trên trang 88). Khi tất cả dữ liệu mà giao dịch cần truy cập đều nằm trong bộ nhớ, giao dịch có thể thực thi nhanh hơn nhiều so với việc chúng phải đợi dữ liệu được tải từ đĩa.
- Các nhà thiết kế cơ sở dữ liệu nhận ra rằng các giao dịch OLTP thường ngắn và chỉ thực hiện một số lượng nhỏ các lần đọc và ghi (xem “Xử lý hoặc phân tích giao dịch?” trên trang 90). Ngược lại, các truy vấn phân tích chạy dài thường ở chế độ chỉ đọc, do đó chúng có thể chạy trên một ảnh chụp nhanh nhất quán (sử dụng cách ly ảnh chụp nhanh) bên ngoài vòng thực thi nối tiếp.

Cách tiếp cận thực hiện các giao dịch nối tiếp được triển khai trong VoltDB/H-Store, Redis và Datomic \[46, 47, 48\]. Một hệ thống được thiết kế để thực thi đơn luồng đôi khi có thể hoạt động tốt hơn một hệ thống hỗ trợ đồng thời vì nó có thể tránh được chi phí phối hợp của việc khóa.  Tuy nhiên, thông lượng của nó bị giới hạn ở một lõi CPU. Để tận dụng tối đa luồng đơn lẻ đó, các giao dịch cần được cấu trúc khác với hình thức truyền thống của chúng.

**Đóng gói các giao dịch trong các thủ tục được lưu trữ** Trong những ngày đầu của cơ sở dữ liệu, mục đích là một giao dịch cơ sở dữ liệu có thể bao gồm toàn bộ luồng hoạt động của người dùng. Ví dụ: đặt vé máy bay là một quá trình gồm nhiều giai đoạn (tìm kiếm đường bay, giá vé và chỗ ngồi còn trống; quyết định hành trình; đặt chỗ trên từng chuyến bay trong hành trình; nhập thông tin hành khách; thanh toán).  Các nhà thiết kế cơ sở dữ liệu nghĩ rằng sẽ gọn gàng hơn nếu toàn bộ quá trình đó là một giao dịch để nó có thể được thực hiện nguyên tử.

Thật không may, con người rất chậm trong việc đưa ra quyết định và phản hồi. Nếu một giao dịch cơ sở dữ liệu cần chờ đầu vào từ người dùng thì cơ sở dữ liệu đó cần hỗ trợ một số lượng lớn các giao dịch đồng thời, hầu hết trong số đó đều ở trạng thái rảnh.  Hầu hết các cơ sở dữ liệu không thể thực hiện điều đó một cách hiệu quả và vì vậy hầu hết tất cả các ứng dụng OLTP đều giữ cho các giao dịch diễn ra ngắn gọn bằng cách tránh việc chờ đợi tương tác đối với người dùng trong một giao dịch. Trên web, điều này có nghĩa là một giao dịch được thực hiện trong cùng một yêu cầu HTTP—giao dịch không bao gồm nhiều yêu cầu. Một yêu cầu HTTP mới bắt đầu một giao dịch mới. Mặc dù con người đã được đưa ra khỏi con đường quan trọng, các giao dịch vẫn tiếp tục được thực hiện theo kiểu máy khách/máy chủ tương tác, mỗi lần một câu lệnh.

Một ứng dụng tạo một truy vấn, đọc kết quả, có thể tạo một truy vấn khác tùy thuộc vào kết quả của truy vấn đầu tiên, v.v. Các truy vấn và kết quả được gửi qua lại giữa mã ứng dụng (chạy trên một máy) và máy chủ cơ sở dữ liệu (trên một máy khác).

Trong kiểu giao dịch tương tác này, người ta dành rất nhiều thời gian cho việc giao tiếp mạng giữa ứng dụng và cơ sở dữ liệu. Nếu bạn không cho phép đồng thời trong cơ sở dữ liệu và chỉ xử lý một giao dịch tại một thời điểm thì thông lượng sẽ rất khủng khiếp vì cơ sở dữ liệu sẽ dành phần lớn thời gian để chờ ứng dụng đưa ra truy vấn tiếp theo cho giao dịch hiện tại. Trong loại cơ sở dữ liệu này, cần phải xử lý đồng thời nhiều giao dịch để có được hiệu suất hợp lý.

Vì lý do này, các hệ thống xử lý giao dịch nối tiếp đơn luồng không cho phép các giao dịch tương tác đa câu lệnh. Thay vào đó, ứng dụng phải gửi trước toàn bộ mã giao dịch tới cơ sở dữ liệu, dưới dạng *thủ tục được lưu trữ*. Sự khác biệt giữa các phương pháp này được minh họa trong Hình 7-9.  Với điều kiện là tất cả dữ liệu mà một giao dịch yêu cầu đều nằm trong bộ nhớ, quy trình được lưu trữ có thể thực thi rất nhanh mà không cần phải chờ bất kỳ I/O mạng hoặc đĩa nào.

![Hình](/img/p276-72.jpg)

*Hình 7-9. Sự khác biệt giữa giao dịch tương tác và thủ tục được lưu trữ (sử dụng* *giao dịch mẫu trong Hình 7-8).*

**Ưu điểm và nhược điểm của thủ tục lưu trữ** Các thủ tục lưu trữ đã tồn tại một thời gian trong cơ sở dữ liệu quan hệ và chúng là một phần của tiêu chuẩn SQL (SQL/PSM) từ năm 1999. Chúng đã mang tiếng xấu vì nhiều lý do:

- Mỗi nhà cung cấp cơ sở dữ liệu có ngôn ngữ riêng cho các thủ tục được lưu trữ (Oracle có PL/SQL, SQL Server có T-SQL, PostgreSQL có PL/pgSQL, v.v.). Những ngôn ngữ này không theo kịp sự phát triển của các ngôn ngữ lập trình có mục đích chung, vì vậy chúng trông khá xấu và cổ xưa theo quan điểm ngày nay, đồng thời chúng thiếu hệ sinh thái thư viện mà bạn tìm thấy ở hầu hết các ngôn ngữ lập trình.
- Mã chạy trong cơ sở dữ liệu rất khó quản lý: so với máy chủ ứng dụng, mã chạy trong cơ sở dữ liệu khó gỡ lỗi hơn, khó kiểm soát và triển khai phiên bản hơn, kiểm tra khó hơn và khó tích hợp với hệ thống thu thập số liệu để theo dõi.
- Cơ sở dữ liệu thường nhạy cảm hơn về hiệu năng so với máy chủ ứng dụng vì một phiên bản cơ sở dữ liệu thường được nhiều máy chủ ứng dụng chia sẻ. Một thủ tục lưu trữ được viết sai (ví dụ: sử dụng nhiều bộ nhớ hoặc thời gian CPU) trong cơ sở dữ liệu có thể gây ra nhiều rắc rối hơn so với mã được viết sai tương đương trong máy chủ ứng dụng.

Tuy nhiên, những vấn đề đó có thể được khắc phục.  Việc triển khai hiện đại các thủ tục được lưu trữ đã loại bỏ PL/SQL và thay vào đó sử dụng các ngôn ngữ lập trình có mục đích chung hiện có: VoltDB sử dụng Java hoặc Groovy, Datomic sử dụng Java hoặc Clojure và Redis sử dụng Lua.

Với các thủ tục được lưu trữ và dữ liệu trong bộ nhớ, việc thực hiện tất cả các giao dịch trên một luồng đơn trở nên khả thi. Vì chúng không cần đợi I/O và tránh được chi phí hoạt động của các cơ chế kiểm soát tương tranh khác nên chúng có thể đạt được thông lượng khá tốt trên một luồng.

VoltDB cũng sử dụng các thủ tục được lưu trữ để sao chép: thay vì sao chép giao dịch ghi từ nút này sang nút khác, nó thực thi cùng một thủ tục được lưu trữ trên mỗi bản sao. Do đó, VoltDB yêu cầu các thủ tục được lưu trữ phải *có tính xác định* (khi chạy trên các nút khác nhau, chúng phải tạo ra cùng một kết quả). Ví dụ: nếu một giao dịch cần sử dụng ngày và giờ hiện tại, thì giao dịch đó phải thực hiện việc đó thông qua các API xác định đặc biệt.

### Phân vùng

Việc thực hiện tất cả các giao dịch một cách tuần tự giúp việc kiểm soát đồng thời đơn giản hơn nhiều nhưng lại giới hạn thông lượng giao dịch của cơ sở dữ liệu ở tốc độ của một lõi CPU trên một máy. Các giao dịch chỉ đọc có thể được thực thi ở nơi khác bằng cách sử dụng cách ly ảnh chụp nhanh, nhưng đối với các ứng dụng có thông lượng ghi cao, bộ xử lý giao dịch đơn luồng có thể trở thành một nút thắt cổ chai nghiêm trọng.

Để mở rộng quy mô thành nhiều lõi CPU và nhiều nút, bạn có thể phân vùng dữ liệu của mình (xem Chương 6), tính năng này được hỗ trợ trong VoltDB. Nếu bạn có thể tìm cách phân vùng tập dữ liệu của mình để mỗi giao dịch chỉ cần đọc và ghi dữ liệu trong một phân vùng duy nhất thì mỗi phân vùng có thể có luồng xử lý giao dịch riêng chạy độc lập với các phân vùng khác. Trong trường hợp này, bạn có thể cung cấp cho mỗi lõi CPU một phân vùng riêng, điều này cho phép thông lượng giao dịch của bạn mở rộng tuyến tính theo số lượng lõi CPU \[47\].

Tuy nhiên, đối với bất kỳ giao dịch nào cần truy cập vào nhiều phân vùng, cơ sở dữ liệu phải điều phối giao dịch trên tất cả các phân vùng mà nó chạm vào.  Quy trình được lưu trữ cần phải được thực hiện theo bước khóa trên tất cả các phân vùng để đảm bảo khả năng tuần tự hóa trên toàn bộ hệ thống.

Vì các giao dịch nhiều phân vùng có thêm chi phí phối hợp nên chúng chậm hơn rất nhiều so với các giao dịch phân vùng đơn.  VoltDB báo cáo thông lượng khoảng 1.000 lần ghi phân vùng chéo mỗi giây, thấp hơn nhiều so với thông lượng phân vùng đơn của nó và không thể tăng lên bằng cách thêm nhiều máy hơn \[49\].

Việc các giao dịch có thể được phân vùng đơn hay không phụ thuộc rất nhiều vào cấu trúc dữ liệu được ứng dụng sử dụng. Dữ liệu khóa-giá trị đơn giản thường có thể được phân vùng rất dễ dàng, nhưng dữ liệu có nhiều chỉ mục phụ có thể yêu cầu nhiều sự phối hợp giữa các phân vùng (xem “Phân vùng và chỉ mục phụ” trên trang 206).

**Tóm tắt quá trình thực hiện nối tiếp** Việc thực hiện tuần tự các giao dịch đã trở thành một cách khả thi để đạt được sự cô lập có thể tuần tự hóa trong một số ràng buộc nhất định:

- Mọi giao dịch phải nhỏ và nhanh, vì chỉ cần một giao dịch chậm có thể khiến toàn bộ quá trình xử lý giao dịch bị đình trệ.
- Nó bị giới hạn trong các trường hợp sử dụng mà tập dữ liệu đang hoạt động có thể vừa với bộ nhớ.  Dữ liệu hiếm khi được truy cập có thể được chuyển vào đĩa, nhưng nếu cần truy cập trong một giao dịch đơn luồng thì hệ thống sẽ rất chậm.x
- Thông lượng ghi phải đủ thấp để được xử lý trên một lõi CPU, nếu không các giao dịch cần được phân vùng mà không yêu cầu phối hợp giữa các phân vùng.
- Các giao dịch đa phân vùng là có thể thực hiện được, nhưng có một giới hạn cứng về mức độ chúng có thể được sử dụng.

x. If a transaction needs to access data that’s not in memory, the best solution may be to abort the transac‐ tion, asynchronously fetch the data into memory while continuing to process other transactions, and then restart the transaction when the data has been loaded. This approach is known as *anti-caching*, as previously mentioned in “Keeping everything in memory” on page 88.

## Khóa hai pha (2PL)

Trong khoảng 30 năm, chỉ có một thuật toán được sử dụng rộng rãi cho khả năng tuần tự hóa trong cơ sở dữ liệu: *khóa hai pha* (2PL).xi

### 2PL is not 2PC

Lưu ý rằng mặc dù  *khóa* (2PL) hai pha nghe có vẻ rất giống với *cam kết* hai pha (2PC), nhưng chúng hoàn toàn khác nhau. Chúng ta sẽ thảo luận về 2PC trong Chương 9.

Trước đây chúng ta đã thấy rằng các khóa thường được sử dụng để ngăn chặn việc ghi bẩn (xem “Không ghi bẩn” trên trang 235): nếu hai giao dịch đồng thời cố gắng ghi vào cùng một đối tượng, thì khóa đảm bảo rằng người viết thứ hai phải đợi cho đến khi người viết thứ nhất hoàn thành giao dịch của nó (bị hủy bỏ hoặc đã cam kết) trước khi nó có thể tiếp tục. Khóa hai pha cũng tương tự nhưng yêu cầu khóa mạnh hơn nhiều. Một số giao dịch được phép đọc đồng thời cùng một đối tượng miễn là không có ai ghi vào nó.  Nhưng ngay khi bất kỳ ai muốn viết (sửa đổi hoặc xóa) một đối tượng thì cần có quyền truy cập độc quyền:

- Nếu giao dịch A đã đọc một đối tượng và giao dịch B muốn ghi vào đối tượng đó thì B phải đợi cho đến khi A cam kết hoặc hủy bỏ trước khi có thể tiếp tục. (Điều này đảm bảo rằng B không thể thay đổi đối tượng một cách bất ngờ sau lưng A.)
- Nếu giao dịch A đã ghi một đối tượng và giao dịch B muốn đọc đối tượng đó thì B phải đợi cho đến khi A cam kết hoặc hủy bỏ trước khi có thể tiếp tục.  (Đọc phiên bản cũ của đối tượng, như trong Hình 7-1, không được chấp nhận theo 2PL.) Trong 2PL, người viết không chỉ chặn những người viết khác; họ cũng chặn người đọc và ngược lại. Cách ly ảnh chụp nhanh có câu thần chú *người đọc không bao giờ chặn người* *viết và người viết không bao giờ chặn người đọc* (xem “Triển khai cách ly ảnh chụp nhanh” trên trang 239), điều này thể hiện sự khác biệt chính giữa cách ly ảnh chụp nhanh và khóa hai pha.  Mặt khác, vì 2PL cung cấp khả năng tuần tự hóa nên nó bảo vệ chống lại tất cả các điều kiện chạy đua đã thảo luận trước đó, bao gồm cả các bản cập nhật bị mất và lỗi ghi. **Thực hiện khóa hai pha** 2PL được sử dụng bởi mức cô lập có thể tuần tự hóa trong MySQL (InnoDB) và SQL Server cũng như mức cô lập đọc lặp lại trong DB2 \[23, 36\].

xi. Sometimes called *strong strict two-phase locking* (SS2PL) to distinguish it from other variants of 2PL.

Việc chặn người đọc và người viết được thực hiện bằng cách khóa từng đối tượng trong cơ sở dữ liệu. Khóa có thể ở *chế độ chia sẻ* hoặc ở *chế độ độc quyền*. Khóa được sử dụng như sau:

- Nếu một giao dịch muốn đọc một đối tượng, trước tiên nó phải lấy được khóa ở chế độ chia sẻ. Một số giao dịch được phép giữ khóa ở chế độ chia sẻ đồng thời, nhưng nếu một giao dịch khác đã có khóa độc quyền trên đối tượng thì các giao dịch này phải chờ.
- Nếu một giao dịch muốn ghi vào một đối tượng, trước tiên nó phải có được khóa ở chế độ độc quyền.  Không có giao dịch nào khác có thể giữ khóa cùng lúc (ở chế độ chia sẻ hoặc ở chế độ độc quyền), vì vậy nếu có bất kỳ khóa nào hiện có trên đối tượng thì giao dịch phải chờ.
- Nếu một giao dịch trước tiên đọc và sau đó ghi một đối tượng, nó có thể nâng cấp khóa chia sẻ của nó thành khóa độc quyền.  Việc nâng cấp hoạt động giống như nhận trực tiếp một khóa độc quyền.
- Sau khi giao dịch đã có được khóa, nó phải tiếp tục giữ khóa cho đến khi kết thúc giao dịch (cam kết hoặc hủy bỏ).  Đây là nguồn gốc của cái tên “hai giai đoạn”: giai đoạn đầu tiên (trong khi giao dịch đang thực hiện) là khi các khóa được lấy và giai đoạn thứ hai (khi kết thúc giao dịch) là khi tất cả các khóa được giải phóng.

Vì có quá nhiều khóa được sử dụng nên rất dễ xảy ra trường hợp giao dịch A bị kẹt chờ giao dịch B mở khóa và ngược lại.  Tình trạng này được gọi là*bế tắc*.  Cơ sở dữ liệu tự động phát hiện sự bế tắc giữa các giao dịch và hủy bỏ một trong số chúng để những giao dịch khác có thể tiến triển.  Giao dịch bị hủy bỏ cần được ứng dụng thử lại.

### Hiệu suất khóa hai pha

Nhược điểm lớn của khóa hai pha và lý do tại sao nó không được mọi người sử dụng kể từ những năm 1970 là hiệu suất: thông lượng giao dịch và thời gian phản hồi của các truy vấn kém hơn đáng kể khi sử dụng khóa hai pha so với cách ly yếu.

Điều này một phần là do chi phí để lấy và giải phóng tất cả các khóa đó, nhưng quan trọng hơn là do tính đồng thời giảm.  Theo thiết kế, nếu hai giao dịch đồng thời cố gắng thực hiện bất kỳ điều gì có thể dẫn đến tình trạng chạy đua theo bất kỳ cách nào, thì một giao dịch phải đợi giao dịch kia hoàn thành.

Cơ sở dữ liệu quan hệ truyền thống không giới hạn thời lượng của giao dịch vì chúng được thiết kế cho các ứng dụng tương tác chờ dữ liệu đầu vào của con người.  Do đó, khi một giao dịch phải đợi một giao dịch khác thì không có giới hạn về thời gian chờ đợi. Ngay cả khi bạn đảm bảo rằng bạn thực hiện tất cả các giao dịch của mình một cách ngắn gọn, hàng đợi có thể hình thành nếu một số giao dịch muốn truy cập vào cùng một đối tượng, vì vậy một giao dịch có thể phải đợi một số giao dịch khác hoàn thành trước khi nó có thể thực hiện bất kỳ điều gì. Vì lý do này, cơ sở dữ liệu chạy 2PL có thể có độ trễ khá không ổn định và chúng có thể rất chậm ở phân vị cao (xem “Mô tả Hiệu suất” trên trang 13) nếu có xung đột trong khối lượng công việc.  Có thể chỉ cần một giao dịch chậm hoặc một giao dịch truy cập nhiều dữ liệu và thu được nhiều khóa, có thể khiến phần còn lại của hệ thống ngừng hoạt động.  Sự mất ổn định này là vấn đề khi cần hoạt động mạnh mẽ.

Mặc dù bế tắc có thể xảy ra với mức cách ly cam kết đọc dựa trên khóa, nhưng chúng xảy ra thường xuyên hơn nhiều trong cách ly tuần tự hóa 2PL (tùy thuộc vào kiểu truy cập trong giao dịch của bạn). Đây có thể là một vấn đề khác về hiệu suất: khi một giao dịch bị hủy do bế tắc và được thử lại, nó cần phải thực hiện lại công việc của mình. Nếu bế tắc xảy ra thường xuyên, điều này có nghĩa là nỗ lực bị lãng phí đáng kể. **Khóa vị ngữ** Trong phần mô tả trước về ổ khóa, chúng tôi đã đề cập đến một chi tiết tinh tế nhưng quan trọng. Trong “Phantom gây ra sai lệch ghi” ở trang 250, chúng ta đã thảo luận về vấn đề  *phantoms*—tức là, một giao dịch thay đổi kết quả truy vấn tìm kiếm của một giao dịch khác. Một cơ sở dữ liệu có khả năng cách ly tuần tự hóa phải ngăn chặn các ảo ảnh. Trong ví dụ đặt phòng họp, điều này có nghĩa là nếu một giao dịch đã tìm kiếm các đặt phòng hiện có cho một phòng trong một khoảng thời gian nhất định (xem Ví dụ 7-2), một giao dịch khác không được phép đồng thời chèn hoặc cập nhật một đặt phòng khác cho cùng một phòng và khoảng thời gian. (Bạn có thể đồng thời chèn đặt phòng cho các phòng khác hoặc cho cùng một phòng vào một thời điểm khác mà không ảnh hưởng đến đặt phòng được đề xuất.)

Chúng ta thực hiện điều này như thế nào? Về mặt khái niệm, chúng ta cần một *khóa* *vị ngữ* \[3\]. Nó hoạt động tương tự như khóa chia sẻ/độc quyền được mô tả trước đó, nhưng thay vì thuộc về một đối tượng cụ thể (ví dụ: một hàng trong bảng), nó thuộc về tất cả các đối tượng phù hợp với một số điều kiện tìm kiếm, chẳng hạn như:

```
SELECT * FROM bookings
  WHERE room_id = 123 AND
    end_time   > '2018-01-01 12:00' AND
    start_time < '2018-01-01 13:00';
```

Khóa vị ngữ hạn chế quyền truy cập như sau:

- Nếu giao dịch A muốn đọc các đối tượng khớp với một số điều kiện, như trong truy vấn `SELECT` đó, thì nó phải có được khóa vị từ chế độ chia sẻ đối với các điều kiện của truy vấn. Nếu một giao dịch B khác hiện có khóa độc quyền trên bất kỳ đối tượng nào phù hợp với các điều kiện đó thì A phải đợi cho đến khi B mở khóa trước khi được phép thực hiện truy vấn.
- Nếu giao dịch A muốn chèn, cập nhật hoặc xóa bất kỳ đối tượng nào, trước tiên nó phải kiểm tra xem giá trị cũ hoặc giá trị mới có khớp với bất kỳ khóa vị từ hiện có nào không.  Nếu có một khóa vị ngữ phù hợp được giữ bởi giao dịch B thì A phải đợi cho đến khi B cam kết hoặc hủy bỏ trước khi có thể tiếp tục.

Ý tưởng chính ở đây là khóa vị ngữ áp dụng ngay cả với các đối tượng chưa tồn tại trong cơ sở dữ liệu nhưng có thể được thêm vào trong tương lai (ảo).  Nếu khóa hai pha bao gồm khóa vị ngữ, thì cơ sở dữ liệu sẽ ngăn chặn tất cả các dạng ghi lệch và các điều kiện tương tranh khác, do đó, sự cô lập của nó có thể được tuần tự hóa.

**Khóa phạm vi chỉ mục** Thật không may, khóa vị từ không hoạt động tốt: nếu có nhiều khóa bởi các giao dịch đang hoạt động, việc kiểm tra các khóa phù hợp sẽ trở nên tốn thời gian. Vì lý do đó, hầu hết các cơ sở dữ liệu có 2PL thực sự triển khai *khóa phạm vi chỉ mục* (còn được gọi là *khóa phím tiếp theo*), đây là một phép tính gần đúng đơn giản hóa của khóa vị từ \[41, 50\]. Sẽ an toàn hơn khi đơn giản hóa một vị từ bằng cách làm cho nó khớp với một tập hợp đối tượng lớn hơn. Ví dụ: nếu bạn có khóa vị ngữ cho các đặt phòng phòng 123 trong khoảng thời gian từ trưa đến 1 giờ chiều, bạn có thể ước chừng nó bằng cách khóa các đặt phòng cho phòng 123 bất kỳ lúc nào hoặc bạn có thể ước chừng nó bằng cách khóa tất cả các phòng (không chỉ phòng 123) trong khoảng thời gian từ trưa đến 1 giờ chiều. Điều này là an toàn, bởi vì bất kỳ cách viết nào khớp với vị từ ban đầu chắc chắn cũng sẽ khớp với các giá trị gần đúng. Trong cơ sở dữ liệu đặt phòng, bạn có thể có chỉ mục trên cột `room_id` và/hoặc chỉ mục trên `start_time` và `end_time` (nếu không, truy vấn trước đó sẽ rất chậm trên cơ sở dữ liệu lớn):

- Giả sử chỉ mục của bạn nằm trên `room_id` và cơ sở dữ liệu sử dụng chỉ mục này để tìm các lượt đặt phòng hiện có cho phòng 123. Giờ đây, cơ sở dữ liệu có thể chỉ cần đính kèm một khóa chung vào mục nhập chỉ mục này, cho biết rằng một giao dịch đã tìm kiếm các lượt đặt phòng cho phòng 123.
- Ngoài ra, nếu cơ sở dữ liệu sử dụng chỉ mục dựa trên thời gian để tìm các đăng ký hiện có, nó có thể gắn khóa chung vào một loạt giá trị trong chỉ mục đó, cho biết rằng giao dịch đã tìm kiếm các đăng ký trùng với khoảng thời gian từ trưa đến 1 giờ chiều. vào ngày 1 tháng 1 năm 2018.

Dù bằng cách nào, điều kiện tìm kiếm gần đúng sẽ được gắn vào một trong các chỉ mục. Bây giờ, nếu một giao dịch khác muốn chèn, cập nhật hoặc xóa đặt phòng cho cùng một phòng và/hoặc một khoảng thời gian trùng lặp, giao dịch đó sẽ phải cập nhật cùng một phần của chỉ mục. Trong quá trình thực hiện sẽ gặp phải khóa dùng chung và buộc phải đợi cho đến khi khóa được giải phóng.

Điều này cung cấp sự bảo vệ hiệu quả chống lại hiện tượng ảo và viết sai.  Khóa phạm vi chỉ mục không chính xác như khóa vị ngữ (chúng có thể khóa phạm vi lớn hơn của object hơn mức cần thiết để duy trì khả năng tuần tự hóa), nhưng vì chúng có chi phí chung thấp hơn nhiều nên chúng là một sự thỏa hiệp tốt.

Nếu không có chỉ mục phù hợp để gắn khóa phạm vi, cơ sở dữ liệu có thể chuyển về khóa chung trên toàn bộ bảng. Điều này sẽ không tốt cho hiệu suất vì nó sẽ dừng tất cả các giao dịch khác được ghi vào bảng, nhưng đó là vị trí dự phòng an toàn.

**Cách ly ảnh chụp nhanh có thể tuần tự hóa (SSI)**

Chương này đã vẽ nên một bức tranh ảm đạm về kiểm soát tương tranh trong cơ sở dữ liệu. Một mặt, chúng ta có các triển khai khả năng tuần tự hóa không hoạt động tốt (khóa hai giai đoạn) hoặc không có quy mô tốt (thực thi nối tiếp). Mặt khác, chúng tôi có mức độ cô lập yếu có hiệu suất tốt nhưng dễ gặp phải nhiều tình trạng tương tranh khác nhau (mất bản cập nhật, viết sai, ảo, v.v.). Về cơ bản, sự cô lập có thể tuần tự hóa và hiệu suất tốt có mâu thuẫn với nhau không?

Có lẽ là không: một thuật toán có tên là *cách ly ảnh chụp nhanh có thể tuần tự hóa* (SSI) rất hứa hẹn.  Nó cung cấp khả năng tuần tự hóa đầy đủ nhưng chỉ có một hạn chế nhỏ về hiệu suất so với cách ly ảnh chụp nhanh. SSI khá mới: nó được mô tả lần đầu tiên vào năm 2008 \[40\] và là chủ đề trong luận án tiến sĩ của Michael Cahill \[51\].

Ngày nay SSI được sử dụng cả trong cơ sở dữ liệu một nút (mức cách ly có thể tuần tự hóa trong PostgreSQL kể từ phiên bản 9.1 \[41\]) và cơ sở dữ liệu phân tán (FoundationDB sử dụng thuật toán tương tự). Vì SSI còn quá non trẻ so với các cơ chế kiểm soát đồng thời khác nên nó vẫn đang chứng tỏ hiệu quả của mình trong thực tế, nhưng nó có khả năng đủ nhanh để trở thành mặc định mới trong tương lai.

### Kiểm soát đồng thời bi quan và lạc quan

Khóa hai pha được gọi là cơ chế kiểm soát đồng thời  *bi quan*: nó dựa trên nguyên tắc rằng nếu có bất kỳ điều gì có thể xảy ra sai sót (như được biểu thị bằng khóa được giữ bởi một giao dịch khác), tốt hơn hết là đợi cho đến khi tình hình an toàn trở lại trước khi thực hiện bất kỳ điều gì. Nó giống như *loại trừ lẫn nhau*, được sử dụng để bảo vệ cấu trúc dữ liệu trong lập trình đa luồng.

Theo một nghĩa nào đó, việc thực thi nối tiếp là cực kỳ bi quan: về cơ bản nó tương đương với việc mỗi giao dịch có một khóa độc quyền trên toàn bộ cơ sở dữ liệu (hoặc một phân vùng của cơ sở dữ liệu) trong suốt thời gian giao dịch. Chúng tôi bù đắp cho sự bi quan bằng cách thực hiện mỗi giao dịch rất nhanh, do đó chỉ cần giữ “khóa” trong một thời gian ngắn.

Ngược lại, cách ly ảnh chụp nhanh có thể tuần tự hóa là một kỹ thuật kiểm soát đồng thời *lạc quan*. Lạc quan trong bối cảnh này có nghĩa là thay vì chặn nếu điều gì đó có khả năng nguy hiểm xảy ra, các giao dịch vẫn tiếp tục với hy vọng rằng mọi thứ sẽ ổn.  Khi một giao dịch muốn thực hiện, cơ sở dữ liệu sẽ kiểm tra xem có điều gì xấu xảy ra hay không (tức là liệu sự cách ly có bị vi phạm hay không); nếu vậy thì chuyển đổi hành động bị hủy bỏ và phải được thử lại.  Chỉ các giao dịch được thực hiện tuần tự mới được phép cam kết.

Kiểm soát đồng thời lạc quan là một ý tưởng cũ \[52\], và những ưu điểm cũng như nhược điểm của nó đã được tranh luận trong một thời gian dài \[53\]. Nó hoạt động kém nếu có sự xung đột cao (nhiều giao dịch cố gắng truy cập vào cùng một đối tượng), vì điều này dẫn đến tỷ lệ cao các giao dịch cần phải hủy bỏ. Nếu hệ thống đã gần đạt thông lượng tối đa thì tải giao dịch bổ sung từ các giao dịch được thử lại có thể khiến hiệu suất kém hơn.

Tuy nhiên, nếu có đủ năng lực dự phòng và nếu mức độ tranh chấp giữa các giao dịch không quá cao thì các kỹ thuật kiểm soát đồng thời lạc quan có xu hướng hoạt động tốt hơn các kỹ thuật bi quan.  Có thể giảm bớt sự tranh chấp bằng các phép toán nguyên tử giao hoán: ví dụ: nếu một số giao dịch đồng thời muốn tăng một bộ đếm, thì việc áp dụng các mức tăng theo thứ tự nào không quan trọng (miễn là bộ đếm không được đọc trong cùng một giao dịch), do đó, tất cả các mức tăng đồng thời đều có thể được áp dụng mà không xung đột.

Như tên cho thấy, SSI dựa trên sự cô lập ảnh chụp nhanh—nghĩa là tất cả các lần đọc trong một giao dịch được thực hiện từ một ảnh chụp nhanh nhất quán của cơ sở dữ liệu (xem “Cách ly ảnh chụp nhanh và Đọc lặp lại” trên trang 237). Đây là điểm khác biệt chính so với các kỹ thuật kiểm soát đồng thời lạc quan trước đó. Ngoài khả năng cách ly ảnh chụp nhanh, SSI còn bổ sung một thuật toán để phát hiện xung đột tuần tự hóa giữa các lần ghi và xác định giao dịch nào cần hủy bỏ.

### Các quyết định dựa trên tiền đề lỗi thời

Trước đây, khi thảo luận về độ lệch ghi trong cách ly ảnh chụp nhanh (xem “Viết nghiêng và Phantoms” trên trang 246), chúng tôi đã quan sát thấy một mẫu lặp lại: một giao dịch đọc một số dữ liệu từ cơ sở dữ liệu, kiểm tra kết quả của truy vấn và quyết định thực hiện một số hành động (ghi vào cơ sở dữ liệu) dựa trên kết quả mà nó nhìn thấy. Tuy nhiên, dưới cách ly ảnh chụp nhanh, kết quả từ truy vấn ban đầu có thể không còn được cập nhật vào thời điểm giao dịch được thực hiện vì dữ liệu có thể đã được sửa đổi trong thời gian chờ đợi.

Nói cách khác, giao dịch đang thực hiện một hành động dựa trên  *tiền đề* (một thực tế đúng khi bắt đầu giao dịch, ví dụ: “Hiện có hai bác sĩ đang trực”).  Sau này, khi giao dịch muốn thực hiện, dữ liệu gốc có thể đã thay đổi—tiền đề có thể không còn đúng nữa.

Khi ứng dụng thực hiện một truy vấn (ví dụ: “Có bao nhiêu bác sĩ hiện đang trực?”), cơ sở dữ liệu không biết logic ứng dụng sử dụng kết quả của truy vấn đó như thế nào. Để an toàn, cơ sở dữ liệu cần giả định rằng bất kỳ thay đổi nào trong kết quả truy vấn (tiền đề) đều có nghĩa là việc ghi vào giao dịch đó có thể không hợp lệ.  Nói cách khác, có thể có sự phụ thuộc nhân quả giữa các truy vấn và việc ghi trong giao dịch. Để cung cấp khả năng cách ly có thể tuần tự hóa, cơ sở dữ liệu phải phát hiện các tình huống trong mà giao dịch có thể đã hành động dựa trên tiền đề lỗi thời và hủy bỏ giao dịch trong trường hợp đó.

Làm cách nào để cơ sở dữ liệu biết liệu kết quả truy vấn có thể đã thay đổi hay không?  Có hai trường hợp cần xem xét:

- Phát hiện các lần đọc của phiên bản đối tượng MVCC cũ (việc ghi không được cam kết xảy ra trước khi đọc)
- Phát hiện việc ghi ảnh hưởng đến lần đọc trước (việc ghi xảy ra sau lần đọc)

**Phát hiện các lần đọc MVCC cũ** Hãy nhớ lại rằng cách ly ảnh chụp nhanh thường được thực hiện bằng điều khiển đồng thời nhiều phiên bản (MVCC; xem Hình 7-10). Khi một giao dịch đọc từ một ảnh chụp nhanh nhất quán trong cơ sở dữ liệu MVCC, nó sẽ bỏ qua việc ghi được thực hiện bởi bất kỳ giao dịch nào khác chưa được thực hiện tại thời điểm chụp ảnh nhanh.  Trong Hình 7-10, giao dịch 43 thấy Alice có `on_call = true`, vì giao dịch 42 (đã sửa đổi trạng thái đang gọi của Alice) không được cam kết.  Tuy nhiên, vào thời điểm giao dịch 43 muốn cam kết thì giao dịch 42 đã được cam kết. Điều này có nghĩa là thao tác ghi bị bỏ qua khi đọc từ ảnh chụp nhanh nhất quán hiện đã có hiệu lực và tiền đề của giao dịch 43 không còn đúng nữa.

![Hình](/img/p285-73.jpg)

*Hình 7-10. Phát hiện khi giao dịch đọc các giá trị lỗi thời từ ảnh chụp nhanh* *MVCC.*

Để ngăn chặn sự bất thường này, cơ sở dữ liệu cần theo dõi khi giao dịch bỏ qua việc ghi của giao dịch khác do quy tắc hiển thị của MVCC. Khi giao dịch muốn thực hiện, cơ sở dữ liệu sẽ kiểm tra xem liệu bất kỳ thao tác ghi nào bị bỏ qua hiện đã được thực hiện hay chưa. Nếu vậy, giao dịch phải bị hủy bỏ.

Tại sao phải đợi cho đến khi cam kết?  Tại sao không hủy bỏ giao dịch 43 ngay lập tức khi phát hiện thấy nội dung đọc cũ? Chà, nếu giao dịch 43 là giao dịch chỉ đọc thì nó sẽ không cần phải bị hủy bỏ vì không có nguy cơ viết sai. Tại thời điểm giao dịch 43 được đọc, cơ sở dữ liệu vẫn chưa biết liệu giao dịch đó sau đó có thực hiện ghi hay không. Hơn nữa, giao dịch 42 có thể vẫn chưa bị hủy bỏ hoặc có thể vẫn chưa được cam kết tại thời điểm giao dịch 43 được thực hiện và do đó, việc đọc cuối cùng có thể không bị cũ. Bằng cách tránh việc hủy bỏ không cần thiết, SSI duy trì khả năng hỗ trợ cách ly ảnh chụp nhanh cho các lần đọc trong thời gian dài từ một ảnh chụp nhanh nhất quán.

**Phát hiện việc ghi ảnh hưởng đến lần đọc trước** Trường hợp thứ hai cần xem xét là khi một giao dịch khác sửa đổi dữ liệu sau khi nó được đọc. Trường hợp này được minh họa trong Hình 7-11.

![Hình](/img/p286-74.jpg)

*Hình 7-11. Trong cách ly ảnh chụp nhanh có thể tuần tự hóa, phát hiện khi một giao* *dịch sửa đổi số lần đọc của giao dịch khác.*

Trong ngữ cảnh khóa hai pha, chúng ta đã thảo luận về khóa phạm vi chỉ mục (xem “Khóa phạm vi chỉ mục” trên trang 260), cho phép cơ sở dữ liệu khóa quyền truy cập vào tất cả các hàng khớp với một số truy vấn tìm kiếm, chẳng hạn như `WHERE shift_id = 1234`. Chúng ta có thể sử dụng kỹ thuật tương tự ở đây, ngoại trừ việc khóa SSI không chặn các giao dịch khác.

Trong Hình 7-11, giao dịch 42 và 43 đều tìm kiếm bác sĩ trực trong ca `1234`. Nếu có chỉ mục trên `shift_id`, cơ sở dữ liệu có thể sử dụng mục chỉ mục 1234 để ghi lại thực tế là giao dịch 42 và 43 đã đọc dữ liệu này.  (Nếu không có chỉ mục, thông tin này có thể được theo dõi ở cấp bảng.) Thông tin này chỉ cần được lưu giữ trong một thời gian: sau khi một giao dịch kết thúc (đã cam kết hoặc bị hủy bỏ) và tất cả các giao dịch đồng thời đã kết thúc, cơ sở dữ liệu có thể quên dữ liệu nó đã đọc.

Khi một giao dịch ghi vào cơ sở dữ liệu, nó phải tìm trong các chỉ mục để tìm bất kỳ giao dịch nào khác gần đây đã đọc dữ liệu bị ảnh hưởng.  Quá trình này tương tự như việc lấy khóa ghi trên phạm vi khóa bị ảnh hưởng, nhưng thay vì chặn cho đến khi người đọc đã cam kết, khóa hoạt động như một dây ba chân: nó chỉ thông báo cho các giao dịch rằng dữ liệu họ đọc có thể không còn cập nhật nữa.

Trong Hình 7-11, giao dịch 43 thông báo cho giao dịch 42 rằng lần đọc trước của nó đã lỗi thời và ngược lại. Giao dịch 42 là người đầu tiên thực hiện cam kết và thành công: mặc dù giao dịch 43 ghi ảnh hưởng đến 42 nhưng 43 chưa được cam kết nên việc ghi vẫn chưa có hiệu lực. Tuy nhiên, khi giao dịch 43 muốn cam kết, việc ghi xung đột từ 42 đã được cam kết nên 43 phải hủy bỏ.

**Hiệu suất cách ly ảnh chụp nhanh có thể tuần tự hóa** Như mọi khi, nhiều chi tiết kỹ thuật ảnh hưởng đến mức độ hoạt động của thuật toán trong thực tế. Ví dụ: một sự đánh đổi là mức độ chi tiết mà tại đó việc đọc và ghi của giao dịch được theo dõi. Nếu cơ sở dữ liệu theo dõi hoạt động của từng giao dịch một cách chi tiết thì có thể xác định chính xác giao dịch nào cần hủy bỏ, nhưng chi phí kế toán có thể trở nên đáng kể. Việc theo dõi ít chi tiết hơn sẽ nhanh hơn nhưng có thể dẫn đến nhiều giao dịch bị hủy hơn mức thực sự cần thiết.

Trong một số trường hợp, một giao dịch có thể đọc thông tin đã bị ghi đè bởi một giao dịch khác: tùy thuộc vào những gì khác đã xảy ra, đôi khi có thể chứng minh rằng kết quả thực thi vẫn có thể tuần tự hóa được. PostgreSQL sử dụng lý thuyết này để giảm số lần hủy bỏ không cần thiết \[11, 41\].

So với khóa hai pha, ưu điểm lớn của cách ly ảnh chụp nhanh có thể tuần tự hóa là một giao dịch không cần phải chặn chờ khóa được giữ bởi một giao dịch khác. Giống như cách ly ảnh chụp nhanh, người viết không chặn người đọc và ngược lại. Nguyên tắc thiết kế này làm cho độ trễ truy vấn dễ dự đoán hơn và ít thay đổi hơn.  Đặc biệt, các truy vấn chỉ đọc có thể chạy trên một ảnh chụp nhanh nhất quán mà không yêu cầu bất kỳ khóa nào, điều này rất hấp dẫn đối với khối lượng công việc đọc nhiều.

So với thực thi nối tiếp, việc cách ly ảnh chụp nhanh có thể tuần tự hóa không bị giới hạn ở thông lượng của một lõi CPU: FoundationDB phân phối khả năng phát hiện xung đột tuần tự hóa trên nhiều máy, cho phép nó mở rộng quy mô đến thông lượng rất cao. Mặc dù dữ liệu có thể được phân vùng trên nhiều máy, nhưng các giao dịch có thể đọc và ghi dữ liệu trên nhiều phân vùng trong khi vẫn đảm bảo khả năng cách ly tuần tự hóa \[54\].

Tỷ lệ hủy bỏ ảnh hưởng đáng kể đến hiệu suất tổng thể của SSI. Ví dụ: một giao dịch đọc và ghi dữ liệu trong một thời gian dài có thể xảy ra xung đột và bị hủy bỏ, vì vậy SSI yêu cầu các giao dịch đọc-ghi phải khá ngắn (các giao dịch chỉ đọc chạy trong thời gian dài có thể được chấp nhận). Tuy nhiên, SSI có lẽ ít nhạy cảm hơn với các giao dịch chậm so với khóa hai pha hoặc thực thi nối tiếp.

## Tóm tắt

Giao dịch là một lớp trừu tượng cho phép ứng dụng giả vờ rằng một số vấn đề tương tranh nhất định và một số loại lỗi phần cứng và phần mềm nhất định không tồn tại. Một loại lỗi lớn được giảm xuống thành một  *hủy bỏ giao dịch* đơn giản và ứng dụng chỉ cần thử lại.

Trong chương này chúng ta đã thấy nhiều ví dụ về các vấn đề mà giao dịch giúp ngăn ngừa. Không phải tất cả các ứng dụng đều dễ gặp phải tất cả những vấn đề đó: một ứng dụng có kiểu truy cập rất đơn giản, chẳng hạn như chỉ đọc và ghi một bản ghi duy nhất, có thể quản lý mà không cần giao dịch.  Tuy nhiên, đối với các mẫu truy cập phức tạp hơn, các giao dịch có thể giảm đáng kể số trường hợp lỗi tiềm ẩn mà bạn cần phải nghĩ tới. Nếu không có giao dịch, các tình huống lỗi khác nhau (xử lý bị lỗi, gián đoạn mạng, mất điện, đầy đĩa, xảy ra đồng thời không mong muốn, v.v.) có nghĩa là dữ liệu có thể trở nên không nhất quán theo nhiều cách khác nhau. Ví dụ: dữ liệu không chuẩn hóa có thể dễ dàng không đồng bộ với dữ liệu nguồn.  Nếu không có giao dịch, sẽ rất khó để suy luận về tác động mà các truy cập tương tác phức tạp có thể gây ra trên cơ sở dữ liệu. Trong chương này, chúng ta đặc biệt đi sâu vào chủ đề kiểm soát đồng thời. Chúng tôi đã thảo luận về một số mức cách ly được sử dụng rộng rãi, đặc biệt là *đã cam kết đọc*, *cách ly* *ảnh chụp nhanh* (đôi khi được gọi là *đọc có thể lặp lại*) và *có thể tuần tự hóa*. Chúng tôi mô tả các mức độ cô lập đó bằng cách thảo luận về các ví dụ khác nhau về điều kiện chủng tộc: *Bài đọc bẩn* Một khách hàng đọc bài viết của khách hàng khác trước khi chúng được cam kết. Mức cô lập đã cam kết đọc và các mức mạnh hơn sẽ ngăn chặn việc đọc sai.

*Viết bẩn* Một máy khách ghi đè lên dữ liệu mà máy khách khác đã ghi nhưng chưa được cam kết. Hầu như tất cả việc triển khai giao dịch đều ngăn chặn việc ghi bẩn.

*Đọc sai lệch (số lần đọc không thể lặp lại)*

Một khách hàng nhìn thấy các phần khác nhau của cơ sở dữ liệu tại các thời điểm khác nhau. Sự cố này thường được ngăn chặn phổ biến nhất bằng tính năng cách ly ảnh chụp nhanh, cho phép giao dịch đọc từ ảnh chụp nhanh nhất quán tại một thời điểm. Nó thường được triển khai với *kiểm soát đồng thời nhiều phiên bản* (MVCC).

*Mất cập nhật* Hai máy khách đồng thời thực hiện chu trình đọc-sửa-ghi. Một người ghi đè lên phần ghi của người kia mà không kết hợp các thay đổi của nó, do đó dữ liệu sẽ bị mất. Một số cách triển khai cách ly ảnh chụp nhanh sẽ tự động ngăn chặn sự bất thường này, trong khi một số cách khác yêu cầu khóa thủ công (`SELECT FOR UPDATE`). *Viết nghiêng* Một giao dịch đọc nội dung nào đó, đưa ra quyết định dựa trên giá trị mà nó nhìn thấy và ghi quyết định vào cơ sở dữ liệu. Tuy nhiên, đến lúc viết xong thì tiền đề của quyết định không còn đúng nữa. Chỉ cách ly có thể tuần tự hóa mới ngăn chặn được sự bất thường này.

*Đọc ảo* Một giao dịch đọc các đối tượng phù hợp với một số điều kiện tìm kiếm.  Một khách hàng khác thực hiện một bài viết ảnh hưởng đến kết quả tìm kiếm đó. Tính năng cách ly ảnh chụp nhanh sẽ ngăn chặn việc đọc ảo đơn giản, nhưng các ảo ảnh trong bối cảnh ghi sai lệch cần được xử lý đặc biệt, chẳng hạn như khóa phạm vi chỉ mục. Mức cách ly yếu sẽ bảo vệ khỏi một số điểm bất thường đó nhưng khiến bạn, nhà phát triển ứng dụng, phải xử lý những điểm khác một cách thủ công (ví dụ: sử dụng khóa rõ ràng).  Chỉ cách ly có thể tuần tự hóa mới bảo vệ được tất cả các vấn đề này. Chúng ta đã thảo luận ba cách tiếp cận khác nhau để thực hiện các giao dịch có thể tuần tự hóa: *Thực hiện các giao dịch theo thứ tự theo nghĩa đen* Nếu bạn có thể thực hiện từng giao dịch rất nhanh và thông lượng giao dịch đủ thấp để xử lý trên một lõi CPU thì đây là một lựa chọn đơn giản và hiệu quả.

*Khóa hai pha* Trong nhiều thập kỷ, đây là cách tiêu chuẩn để triển khai khả năng tuần tự hóa, nhưng nhiều ứng dụng tránh sử dụng nó vì đặc tính hiệu suất của nó.

*Cách ly ảnh chụp nhanh có thể tuần tự hóa (SSI)*

Một thuật toán khá mới giúp tránh được hầu hết nhược điểm của các phương pháp trước đó.  Nó sử dụng một cách tiếp cận lạc quan, cho phép các giao dịch được tiến hành mà không bị chặn.  Khi một giao dịch muốn cam kết, nó sẽ được kiểm tra và bị hủy bỏ nếu quá trình thực thi không được tuần tự hóa.

Các ví dụ trong chương này sử dụng mô hình dữ liệu quan hệ. Tuy nhiên, như đã thảo luận trong “Sự cần thiết của giao dịch đa đối tượng” ở trang 231, giao dịch là một tính năng cơ sở dữ liệu có giá trị, bất kể mô hình dữ liệu nào được sử dụng.

Trong chương này, chúng ta khám phá các ý tưởng và thuật toán chủ yếu trong bối cảnh cơ sở dữ liệu chạy trên một máy. Các giao dịch trong cơ sở dữ liệu phân tán mở ra một loạt thách thức khó khăn mới mà chúng ta sẽ thảo luận trong hai chương tiếp theo.

### References

\[1\] Donald D. Chamberlin, Morton M. Astrahan, Michael W. Blasgen, et al.: “A His‐ tory and Evaluation of System R,” *Communications of the ACM*, volume 24, number 10, pages 632–646, October 1981. doi:10.1145/358769.358784 \[2\] Jim N. Gray, Raymond A. Lorie, Gianfranco R. Putzolu, and Irving L. Traiger: “Granularity of Locks and Degrees of Consistency in a Shared Data Base,” in *Model‐* *ling in Data Base Management Systems: Proceedings of the IFIP Working Conference* *on Modelling in Data Base Management Systems*, edited by G. M. Nijssen, pages 364– 394, Elsevier/North Holland Publishing, 1976. Also in *Readings in Database Systems*, 4th edition, edited by Joseph M. Hellerstein and Michael Stonebraker, MIT Press, 2005. ISBN: 978-0-262-69314-1 \[3\] Kapali P. Eswaran, Jim N. Gray, Raymond A. Lorie, and Irving L. Traiger: “The Notions of Consistency and Predicate Locks in a Database System,” *Communications* *of the ACM*, volume 19, number 11, pages 624–633, November 1976.

\[4\] “ACID Transactions Are Incredibly Helpful,” FoundationDB, LLC, 2013.

\[5\] John D. Cook: “ACID Versus BASE for Database Transactions,” *johndcook.com*, July 6, 2009.

\[6\] Gavin Clarke: “NoSQL’s CAP Theorem Busters: We Don’t Drop ACID,” *theregis‐* *ter.co.uk*, November 22, 2012.

\[7\] Theo Härder and Andreas Reuter: “Principles of Transaction-Oriented Database Recovery,” *ACM Computing Surveys*, volume 15, number 4, pages 287–317, Decem‐ ber 1983. doi:10.1145/289.291 \[8\] Peter Bailis, Alan Fekete, Ali Ghodsi, et al.: “HAT, not CAP: Towards Highly Available Transactions,” at *14th USENIX Workshop on Hot Topics in Operating Sys‐* *tems* (HotOS), May 2013.

\[9\] Armando Fox, Steven D. Gribble, Yatin Chawathe, et al.: “Cluster-Based Scalable Network Services,” at *16th ACM Symposium on Operating Systems Principles* (SOSP), October 1997.

\[10\] Philip A. Bernstein, Vassos Hadzilacos, and Nathan Goodman: *Concurrency* *Control and Recovery in Database Systems*. Addison-Wesley, 1987. ISBN: 978-0-201-10715-9, available online at *research.microsoft.com*.

\[11\] Alan Fekete, Dimitrios Liarokapis, Elizabeth O’Neil, et al.: “Making Snapshot Isolation Serializable,” *ACM Transactions on Database Systems*, volume 30, number 2, pages 492–528, June 2005. doi:10.1145/1071610.1071615

\[12\] Mai Zheng, Joseph Tucek, Feng Qin và Mark Lillibridge: “Tìm hiểu về độ bền của SSD khi gặp sự cố về điện,” tại  *Hội nghị USENIX lần thứ 11 về Công nghệ Tệp* *và Lưu trữ* (FAST), tháng 2 năm 2013.

\[13\] Laurie Denness: “SSD: Món quà và lời nguyền,” *laur.ie*, ngày 2 tháng 6 năm 2015.

\[14\] Adam Surak: “Khi ổ đĩa thể rắn không còn chắc chắn nữa,”  *blog.algolia.com*, ngày 15 tháng 6 năm 2015.

\[15\] Thanumalayan Sankaranarayana Pillai, Vijay Chidambaram, Ramnatthan Ala-gappan, và cộng sự: “Tất cả các hệ thống tệp không được tạo ra như nhau: Về sự phức tạp của việc tạo ra các ứng dụng nhất quán với sự cố,” tại  *Hội nghị chuyên đề* *USENIX lần thứ 11 về Thiết kế và triển khai hệ điều hành* (OSDI), tháng 10 năm 2014. \[16\] Chris Siebenmann: “Vấn đề về độ bền tệp của Unix,” *utcc.utoronto.ca*, ngày 14 tháng 4 năm 2016.

\[17\] Lakshmi N. Bairavasundaram, Garth R. Goodson, Bianca Schroeder, và những người khác: “Phân tích về tham nhũng dữ liệu trong ngăn xếp lưu trữ,” tại *Hội nghị* *USENIX lần thứ 6 về công nghệ tệp và lưu trữ* (FAST), tháng 2 năm 2008.

\[18\] Bianca Schroeder, Raghav Lagisetty và Arif Merchant: “Độ tin cậy của Flash trong sản xuất: Điều được mong đợi và Điều không mong đợi,” tại *Hội nghị USENIX* *lần thứ 14 về Công nghệ Tệp và Lưu trữ* (FAST), tháng 2 năm 2016.

\[19\] Don Allison: “Bộ lưu trữ SSD – Sự thiếu hiểu biết về công nghệ không phải là lý do,” *blog.kore‐ logic.com*, ngày 24 tháng 3 năm 2015.

\[20\] Dave Scherer: “Đó không phải là giao dịch (Cassandra 2.0),”  *blog.founda‐* *tiondb.com*, ngày 6 tháng 9 năm 2013.

\[21\] Kyle Kingsbury: “Có thể gọi cho tôi: Cassandra,” *aphyr.com*, ngày 24 tháng 9 năm 2013.

\[22\] “Hỗ trợ ACID trong Aerospike,” Aerospike, Inc., tháng 6 năm 2014.

\[23\] Martin Kleppmann: “Hermitage: Kiểm tra cái ‘tôi’ trong ACID,”  *martin.klepp-* *mann.com*, ngày 25 tháng 11 năm 2014.

\[24\] Tristan D'Agosta: “BTC bị đánh cắp từ Poloniex,” *bitcointalk.org*, ngày 4 tháng 3 năm 2014.

\[25\] bitcointhief2: “Tôi đã đánh cắp khoảng 100 BTC từ một sàn giao dịch như thế nào và tôi có thể đánh cắp nhiều hơn như thế nào!” *reddit.com*, ngày 2 tháng 2 năm 2014. \[26\] Sudhir Jorwekar, Alan Fekete, Krithi Ramamritham và S. Sudarshan: “Tự động hóa việc phát hiện các bất thường về cách ly ảnh chụp nhanh,” tại *Hội nghị quốc tế* *lần thứ 33 về cơ sở dữ liệu rất lớn* (VLDB), tháng 9 năm 2007.

\[27\] Michael Melanson: “Giao dịch: Giới hạn của sự cô lập,”  *michaelmelan-son.net*, ngày 20 tháng 3 năm 2014.

\[28\] Hal Berenson, Philip A. Bernstein, Jim N. Gray, và cộng sự: “Phê bình về các mức cô lập SQL của ANSI,” tại  *Hội nghị quốc tế ACM về quản lý dữ liệu* (SIG‐ MOD), tháng 5 năm 1995.

\[29\] Atul Adya: “Tính nhất quán yếu: Lý thuyết tổng quát và cách triển khai lạc quan cho các giao dịch phân tán,” Luận án Tiến sĩ, Viện Công nghệ Massachusetts, tháng 3 năm 1999.

\[30\] Peter Bailis, Aaron Davidson, Alan Fekete, và những người khác: “Các giao dịch có tính khả dụng cao: Ưu điểm và hạn chế (Phiên bản mở rộng),” tại  *Hội nghị* *quốc tế lần thứ 40 về cơ sở dữ liệu rất lớn* (VLDB), tháng 9 năm 2014.

\[31\] Bruce Momjian: “MVCC bị vạch mặt,” *momjian.us*, tháng 7 năm 2014.

\[32\] Annamalai Gurusami: “Mức cách ly đọc lặp lại trong InnoDB – Cách thức hoạt động của Chế độ xem đọc nhất quán,” *blogs.oracle.com*, ngày 15 tháng 1 năm 2013.

\[33\] Nikita Prokopov: “Hướng dẫn không chính thức về nội bộ Datomic,”  *tonsky.me*, ngày 6 tháng 5 năm 2014.

\[34\] Baron Schwartz: “Tính bất biến, MVCC và Bộ sưu tập rác,”  *xaprb.com*, ngày 28 tháng 12 năm 2013.

\[35\] J. Chris Anderson, Jan Lehnardt và Noah Slater:  *CouchDB: Hướng dẫn dứt* *khoát*. O'Reilly Media, 2010. ISBN: 978-0-596-15589-6

\[36\] Rikdeb Mukherjee: “Sự cô lập trong DB2 (Đọc lặp lại, Độ ổn định khi đọc, Độ ổn định của con trỏ, Đọc không được cam kết) với các ví dụ,” *mframes.blogspot.co.uk*, ngày 4 tháng 7 năm 2013. \[37\] Steve Hilker: “Tính ổn định của con trỏ (CS) – Cộng đồng IBM DB2,” *toadworld.com*, ngày 14 tháng 3 năm 2013.

\[38\]Nate Wiger: “An Atomic Rant,” *nateware.com*, ngày 18 tháng 2 năm 2010.

\[39\] Joel Jacobson: “Riak 2.0: Kiểu dữ liệu,” *blog.joeljacobson.com*, ngày 23 tháng 3 năm 2014.

\[40\] Michael J. Cahill, Uwe Röhm và Alan Fekete: “Cách ly tuần tự cho cơ sở dữ liệu ảnh chụp nhanh,” tại  *Hội nghị quốc tế ACM về quản lý dữ liệu* (SIG- MOD), tháng 6 năm 2008. doi:10.1145/1376616.1376690 \[41\] Dan R. K. Ports và Kevin Grittner: “Cách ly ảnh chụp nhanh có thể tuần tự hóa trong Post- greSQL,” tại *Hội nghị quốc tế lần thứ 38 về cơ sở dữ liệu rất lớn* (VLDB), tháng 8 năm 2012.

\[42\] Tony Andrews: “Thực thi các ràng buộc phức tạp trong Oracle,” *tonyandrews.blog-spot.co.uk*, ngày 15 tháng 10 năm 2004.

\[43\] Douglas B. Terry, Marvin M. Theimer, Karin Petersen, và những người khác: “Quản lý xung đột cập nhật ở Bayou, một hệ thống lưu trữ sao chép được kết nối yếu,” tại  *ACM lần thứ* *15*

*Hội nghị chuyên đề về Nguyên tắc Hệ điều hành* (SOSP), tháng 12 năm 1995. doi: 10.1145/224056.224070

\[44\] Gary Fredericks: “Lỗi khả năng tuần tự hóa của Postgres,” *github.com*, tháng 9 năm 2015.

\[45\] Michael Stonebraker, Samuel Madden, Daniel J. Abadi, và những người khác: “Sự kết thúc của một kỷ nguyên kiến trúc (Đã đến lúc viết lại hoàn chỉnh),” tại *Hội* *nghị quốc tế lần thứ 33 về cơ sở dữ liệu rất lớn* (VLDB), tháng 9 năm 2007.

\[46\] John Hugg: “Kiến trúc H-Store/VoltDB so với Hệ thống CEP và Kiến trúc phát trực tuyến mới hơn,” tại *Data @Scale Boston*, tháng 11 năm 2014.

\[47\] Robert Kallman, Hideaki Kimura, Jonathan Natkins, và những người khác: “H-Store: Hệ thống xử lý giao dịch bộ nhớ chính phân tán, hiệu suất cao,”  *Kỷ yếu* *của VLDB Endowment*, tập 1, số 2, trang 1496–1499, tháng 8 năm 2008.

\[48\] Rich Hickey: “Kiến trúc của Datomic,” *infoq.com*, ngày 2 tháng 11 năm 2012.

\[49\] John Hugg: “Giải mã những lầm tưởng về Cơ sở dữ liệu trong bộ nhớ VoltDB,” *voltdb.com*, ngày 12 tháng 5 năm 2014.

\[50\] Joseph M. Hellerstein, Michael Stonebraker và James Hamilton: “Kiến trúc của hệ thống cơ sở dữ liệu,”  *Nền tảng và xu hướng trong cơ sở dữ liệu*, tập 1, số 2, trang 141–259, tháng 11 năm 2007. doi:10.1561/1900000002 \[51\] Michael J. Cahill: “Cách ly tuần tự hóa cho cơ sở dữ liệu ảnh chụp nhanh,” Luận án tiến sĩ, Đại học Sydney, tháng 7 năm 2009.

\[52\] D. Z. Badal: “Tính đúng đắn của việc kiểm soát đồng thời và ý nghĩa trong cơ sở dữ liệu phân tán,” tại  *Hội nghị ứng dụng và phần mềm máy tính IEEE quốc tế lần* *thứ 3* (COMPSAC), tháng 11 năm 1979.

\[53\] Rakesh Agrawal, Michael J. Carey và Miron Livny: “Mô hình hóa hiệu suất kiểm soát đồng thời: Các lựa chọn thay thế và ý nghĩa,” *Giao dịch ACM trên hệ* *thống cơ sở dữ liệu* (TODS), tập 12, số 4, trang 609–654, tháng 12 năm 1987. doi: 10.1145/32204.32220 \[54\] Dave Rosenthal: “Cơ sở dữ liệu ở tốc độ 14,4 MHz,” *blog.foundationdb.com*, ngày 10 tháng 12 năm 2014.

![Hình](/img/p294-75.jpg)

