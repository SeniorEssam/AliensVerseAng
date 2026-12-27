import { Component, Input, inject, signal, OnInit, ElementRef, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PublicContextService, ContactSectionData } from '@aliens-verse/api-sdk';
import { BuiltupStyleService } from '../builtup-style.service';

@Component({
  selector: 'av-builtup-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <div class="elementor-element elementor-element-b486ce1 e-flex e-con-boxed e-con e-parent builtup-section builtup-contact-scope" [id]="settings['anchorKey'] || 'contact'" data-id="b486ce1" data-element_type="container" data-e-type="container">
      <div class="e-con-inner">
        <div class="elementor-element elementor-element-f18f202 e-con-full e-flex e-con e-child" data-id="f18f202" data-element_type="container" data-e-type="container">
          <div class="elementor-element elementor-element-1ce556b e-con-full e-flex e-con e-child" data-id="1ce556b" data-element_type="container" data-e-type="container">
            <div class="elementor-element elementor-element-9d104ce e-con-full contact-sidebar e-flex e-con e-child animated fadeInUp" data-id="9d104ce" data-element_type="container" data-e-type="container">
              
              <!-- Call Support Center -->
              <div class="elementor-element elementor-element-aec5e65 contact-info ekit-equal-height-disable elementor-widget elementor-widget-elementskit-icon-box" data-id="aec5e65" data-element_type="widget" data-e-type="widget" data-widget_type="elementskit-icon-box.default">
                <div class="elementor-widget-container">
                  <div class="ekit-wid-con">
                    <div class="elementskit-infobox text-center text-center icon-top-align elementor-animation-">
                      <div class="elementskit-box-header elementor-animation-">
                        <div class="elementskit-info-box-icon">
                          <svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70" fill="none"><g clip-path="url(#clip0_389_16083)"><path d="M68.5417 32.0833C67.7367 32.0833 67.0833 31.43 67.0833 30.625C67.0833 15.3475 54.6525 2.91667 39.375 2.91667C38.57 2.91667 37.9167 2.26333 37.9167 1.45833C37.9167 0.653333 38.57 0 39.375 0C56.2625 0 70 13.7375 70 30.625C70 31.43 69.3467 32.0833 68.5417 32.0833ZM58.3333 30.625C58.3333 20.1717 49.8283 11.6667 39.375 11.6667C38.57 11.6667 37.9167 12.32 37.9167 13.125C37.9167 13.93 38.57 14.5833 39.375 14.5833C48.2213 14.5833 55.4167 21.7788 55.4167 30.625C55.4167 31.43 56.07 32.0833 56.875 32.0833C57.68 32.0833 58.3333 31.43 58.3333 30.625ZM64.8492 64.9571L67.7017 61.6758C69.1833 60.1942 70 58.2225 70 56.1283C70 54.0342 69.1833 52.0596 67.5588 50.4554L60.4246 44.9925C57.3679 41.9358 52.395 41.9329 49.3325 44.9838L44.8642 49.3413C34.1308 44.9692 25.3867 36.2163 20.6733 25.1242L25.0133 20.6763C28.0729 17.6167 28.0729 12.6379 25.1388 9.72125L19.425 2.30417C16.4587 -0.662083 11.2204 -0.592083 8.4 2.23708L4.97583 5.22375C1.76458 8.4175 0 12.7546 0 17.43C0 40.0312 29.9688 70 52.57 70C57.2454 70 61.5796 68.2354 64.8492 64.9571ZM17.2346 4.2175L22.9483 11.6346C24.8704 13.5567 24.8704 16.6863 22.9367 18.6229L17.9142 23.7738C17.5117 24.1879 17.3892 24.8004 17.605 25.3371C22.6479 37.8933 32.5179 47.7604 44.6892 52.4037C45.22 52.6079 45.8208 52.4825 46.2262 52.0887L51.3771 47.0662C51.3771 47.0662 51.3858 47.0575 51.3887 47.0517C53.2525 45.185 56.3588 45.0654 58.5054 47.1771L65.6396 52.64C67.5617 54.5621 67.5617 57.6888 65.5725 59.6867L62.7171 62.9679C60.0688 65.6221 56.4638 67.0833 52.57 67.0833C31.6867 67.0833 2.91667 38.3133 2.91667 17.43C2.91667 13.5363 4.37792 9.93125 6.96208 7.35L10.3892 4.36042C11.3692 3.38042 12.6613 2.90208 13.9329 2.90208C15.155 2.90208 16.3567 3.34542 17.2375 4.22042L17.2346 4.2175Z" style="fill: var(--av-color-accent, #FFB703)"></path></g></svg>
                        </div>
                      </div>
                      <div class="box-body">
                        <h3 class="elementskit-info-box-title">{{ settings['info_title'] || 'Call Support Center' }}</h3>
                        <p><a [href]="'tel:' + (companyInfo()?.company_phone || settings['phone'])" dir="ltr">{{ companyInfo()?.company_phone || settings['phone'] }}</a></p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Email Support -->
              <div class="elementor-element elementor-element-1831205 contact-info ekit-equal-height-disable elementor-widget elementor-widget-elementskit-icon-box" data-id="1831205" data-element_type="widget" data-e-type="widget" data-widget_type="elementskit-icon-box.default">
                <div class="elementor-widget-container">
                  <div class="ekit-wid-con">
                    <div class="elementskit-infobox text-center text-center icon-top-align elementor-animation-">
                      <div class="elementskit-box-header elementor-animation-">
                        <div class="elementskit-info-box-icon">
                          <svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70" fill="none"><g clip-path="url(#clip0_392_16117)"><path fill-rule="evenodd" clip-rule="evenodd" d="M33.0304 0.224684C31.5221 0.548024 30.5569 1.07384 27.5532 3.20843C26.0006 4.31175 24.5101 5.36394 24.2409 5.5466L23.7516 5.87869L17.9942 5.88088C12.2749 5.8832 12.2334 5.88525 11.6928 6.19136C11.3878 6.36418 11.0135 6.73851 10.8407 7.04353C10.5413 7.57209 10.5324 7.69746 10.5302 11.4308L10.528 15.274L5.43522 18.8786C2.63413 20.861 0.267528 22.577 0.175926 22.6917C-0.0831556 23.016 -0.0614173 66.8527 0.198075 67.5801C0.505965 68.4431 1.06665 69.1205 1.81792 69.5369L2.52995 69.9314H35.0007H67.4714L68.1915 69.5325C68.9487 69.1129 69.6795 68.2029 69.8222 67.5018C69.8646 67.2934 69.9528 67.0899 70.0183 67.0494C70.0851 67.0081 70.1374 57.2555 70.1374 44.8274C70.1374 31.0635 70.0888 22.709 70.009 22.7583C69.9384 22.8019 69.8308 22.7561 69.7697 22.6564C69.7088 22.5569 67.3672 20.8531 64.5661 18.8704L59.4733 15.2654L59.4711 11.4266C59.4689 7.69773 59.46 7.57209 59.1606 7.04353C58.9878 6.73851 58.6135 6.36418 58.3085 6.19136C57.7679 5.88525 57.7266 5.8832 52.0029 5.88088L46.2414 5.87869L43.7314 4.10271C39.8144 1.33115 39.3074 1.0022 38.4602 0.683239C36.6343 -0.00390927 34.8139 -0.157718 33.0304 0.224684ZM33.9069 2.41834C33.266 2.52552 31.9256 3.01566 31.4424 3.31959C30.671 3.80466 28.1725 5.61892 28.0884 5.75468C28.043 5.82824 30.8892 5.87869 35.0838 5.87869C38.9733 5.87869 42.13 5.85695 42.0987 5.83056C41.3607 5.20658 38.3609 3.18 37.8235 2.94224C36.6547 2.42545 35.1048 2.21804 33.9069 2.41834ZM12.8522 19.8632V31.5237L21.0037 38.2861C25.4869 42.0055 29.532 45.3743 29.9929 45.7721C31.6871 47.2354 33.0389 47.7764 35.0007 47.7766C37.0862 47.7767 38.2306 47.2747 40.5011 45.364C40.9754 44.9649 44.9152 41.6909 49.2562 38.0885L57.1491 31.5386V19.8708V8.20291H35.0007H12.8522V19.8632ZM35.2741 12.7998C31.3113 13.2116 28.5228 14.4579 25.6522 17.1004C23.6329 18.9594 21.8714 21.7746 21.1679 24.2674C20.9151 25.163 20.8586 25.7078 20.8566 27.2752C20.8534 29.5764 21.0567 30.4915 22.0109 32.4705C23.7378 36.052 26.6585 38.1383 31.2682 39.0833C37.8571 40.4339 43.6384 39.2824 47.4434 35.8612C48.904 34.5482 49.299 33.5972 48.6383 32.9851C48.3445 32.7128 48.0537 26.252 47.5573 32.6598C47.4328 32.6685 46.8442 33.1583 46.2493 33.7483C44.0126 35.9672 41.1751 37.0979 37.3932 37.2775C34.8054 37.4004 31.9809 37.0225 29.5319 36.2257C25.9157 35.0493 23.3488 31.6392 23.1411 27.7363C23.052 26.0591 23.334 24.7073 24.1217 23.0369C25.8595 19.3512 29.4243 16.3995 33.2917 15.4441C34.8065 15.0699 37.1563 15.0341 38.6792 15.3619C41.964 16.0692 44.6828 18.7386 45.4518 22.0115C45.721 23.1569 45.7243 25.4098 45.4584 26.4603C44.9725 28.3803 43.6202 30.327 42.3835 30.887C41.5323 31.2726 40.166 31.2784 39.7858 30.8982C39.4454 30.5578 39.4439 30.6039 39.8464 29.0089C40.2515 27.4037 41.6999 20.2461 41.6999 19.8493C41.6999 19.6934 41.554 19.3962 41.3759 19.1891C41.1289 18.9021 40.9292 18.8123 40.5378 18.8123C39.8792 18.8123 39.4292 19.3047 39.3 20.1669L39.2068 20.7884L38.5574 20.181C35.3147 17.1477 30.504 18.7747 28.0912 23.7205C27.3607 25.2177 27.0756 26.3716 27.073 27.8419C27.0671 31.0422 28.9787 33.2807 31.9736 33.5804C33.4299 33.7261 35.4777 33.0889 36.7899 32.0814L37.3779 31.6301L37.7967 32.1869C38.0407 32.5116 38.5287 32.9048 38.9665 33.1299C39.6695 33.4912 39.8048 33.5128 41.0846 33.4681C42.272 33.4266 42.5709 33.3644 43.3573 32.9949C44.4411 32.4857 45.2071 31.8205 46.017 30.6855C46.814 29.5688 47.3766 28.338 47.7311 26.9362C47.9824 25.9424 48.0122 25.5264 47.9511 23.8649C47.8765 21.8414 47.6593 20.827 46.9853 19.3545C45.8552 16.8861 43.4968 14.6388 40.9781 13.6305C39.5895 13.0746 36.6916 12.6526 35.2741 12.7998ZM6.81075 20.7471C4.80399 22.157 3.17362 23.3546 3.1877 23.4088C3.20192 23.4629 4.84391 24.8647 6.83659 26.524L10.4596 29.541L10.4966 26.6557C10.5169 25.0688 10.5169 22.5135 10.4966 20.9772L10.4596 18.1841L6.81075 20.7471ZM59.4733 23.8582C59.4733 29.3227 59.483 29.5395 59.7208 29.3679C60.3937 28.8822 66.8552 23.4671 66.8485 23.3943C66.8419 23.3206 60.1583 18.5618 59.6644 18.2791C59.502 18.1862 59.4733 19.0261 59.4733 23.8582ZM33.8 21.1112C32.0898 21.6677 30.2698 23.8582 29.5981 26.1686C29.2756 27.2783 29.3609 28.8339 29.793 29.7174C30.4173 30.9941 31.8593 31.5336 33.5138 31.1096C34.6597 30.8161 35.538 30.2302 36.4585 29.1451C37.6739 27.7124 37.8413 27.3871 38.1654 25.8264L38.4657 24.3812L38.0522 23.4975C37.309 21.9095 36.3379 21.1018 35.0255 20.98C34.6735 20.9474 34.122 21.0063 33.8 21.1112ZM0.0673717 44.9803C0.0673717 57.1995 0.0835045 62.1982 0.103192 56.0886C0.12288 49.979 0.12288 39.9814 0.103192 33.8719C0.0835045 27.7622 0.0673717 32.761 0.0673717 44.9803ZM2.32487 46.0695C2.32487 65.1036 2.33895 66.3304 2.55647 66.1542C5.76048 63.5583 26.5924 46.1659 26.5924 46.0869C26.5924 46.0253 21.2399 41.5288 14.6979 36.0946C8.15593 30.6605 2.69565 26.1204 2.56413 26.0057C2.33636 25.8074 2.32487 26.7742 2.32487 46.0695ZM55.4811 35.9386C48.8112 41.4755 43.3663 46.0475 43.3815 46.0987C43.3965 46.1499 48.8537 50.7151 55.5085 56.2434L67.6081 66.295L67.6431 56.1845C67.6624 50.6237 67.6624 41.5285 67.6431 35.9728L67.6081 25.8716L55.4811 35.9386ZM16.4904 57.6114L4.47436 67.6072L19.7375 67.6419C28.1322 67.6611 41.8719 67.6611 50.2701 67.6419L65.5395 67.6072L54.2691 58.2505C48.0704 53.1044 42.6591 48.604 42.2441 48.2496L41.4896 47.6055L40.6719 48.2273C38.6728 49.7475 36.0066 50.4345 33.6298 50.0417C31.915 49.7584 30.5997 49.1669 28.9243 47.9253L28.5065 47.6158L16.4904 57.6114Z" style="fill: var(--av-color-accent, #FFB703)"></path></g><defs><clipPath id="clip0_392_16117"><rect width="70" height="70" fill="white"></rect></clipPath></defs></svg>
                        </div>
                      </div>
                      <div class="box-body">
                        <h3 class="elementskit-info-box-title">{{ settings['info_email_title'] || 'Write To Us' }}</h3>
                        <p><a [href]="'mailto:' + (companyInfo()?.company_email || settings['email'])">{{ companyInfo()?.company_email || settings['email'] }}</a></p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Address Support - Extra just in case -->
              @if (companyInfo()?.company_address || settings['address']) {
                <div class="elementor-element contact-info ekit-equal-height-disable elementor-widget elementor-widget-elementskit-icon-box" data-element_type="widget" data-widget_type="elementskit-icon-box.default">
                  <div class="elementor-widget-container">
                    <div class="ekit-wid-con">
                      <div class="elementskit-infobox text-center text-center icon-top-align elementor-animation-">
                        <div class="elementskit-box-header elementor-animation-">
                          <div class="elementskit-info-box-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="71" height="71" viewBox="0 0 71 71" fill="none"><g clip-path="url(#clip0_474_31)"><path d="M68.901 32.5371C68.096 32.5371 67.4427 33.1997 67.4427 34.0161V47.3275H46.1715L29.526 30.4457V2.95619H36.8177C37.6227 2.95619 38.276 2.29358 38.276 1.47715C38.276 0.660715 37.6227 -0.00189633 36.8177 -0.00189633H13.4844C6.24813 -0.00189633 0.359375 5.97048 0.359375 13.3095V57.6808C0.359375 65.0198 6.24813 70.9922 13.4844 70.9922H57.2344C64.4706 70.9922 70.3594 65.0198 70.3594 57.6808V34.0161C70.3594 33.1997 69.706 32.5371 68.901 32.5371ZM13.4844 2.95619H26.6094V30.144L3.27604 41.9763V13.3095C3.27604 7.60039 7.85521 2.95619 13.4844 2.95619ZM3.27604 57.6808V45.2835L27.779 32.8565L43.6748 48.9781L30.6694 68.0311H13.4844C7.85521 68.0311 3.27604 63.3899 3.27604 57.6808ZM57.2344 68.0341H34.216L46.3319 50.2856H67.4427V57.6808C67.4427 63.3899 62.8635 68.0341 57.2344 68.0341ZM54.3177 22.1838C57.5348 22.1838 60.151 19.5304 60.151 16.2676C60.151 13.0048 57.5348 10.3514 54.3177 10.3514C51.1006 10.3514 48.4844 13.0048 48.4844 16.2676C48.4844 19.5304 51.1006 22.1838 54.3177 22.1838ZM54.3177 13.3095C55.9277 13.3095 57.2344 14.6347 57.2344 16.2676C57.2344 17.9004 55.9277 19.2257 54.3177 19.2257C52.7077 19.2257 51.401 17.9004 54.3177 16.2676C51.401 14.6347 52.7077 13.3095 54.3177 13.3095ZM43.0185 27.7065L48.7702 33.0666C50.2606 34.5397 52.2323 35.3502 54.3177 35.3502C56.4031 35.3502 58.3777 34.5397 59.839 33.0932L65.6577 27.6621C68.691 24.6005 70.3594 20.5302 70.3594 16.1995C70.3594 11.8689 68.691 7.79858 65.6577 4.73696C62.6302 1.6783 58.6023 -0.0078125 54.3177 -0.0078125C50.0331 -0.0078125 46.0052 1.67534 42.9748 4.73696C39.9444 7.79858 38.276 11.8689 38.276 16.1995C38.276 20.5302 39.9444 24.6035 43.0185 27.7065ZM45.031 6.8372C47.5131 4.3317 50.809 2.95619 54.3177 2.95619C57.8265 2.95619 61.1223 4.33466 63.6015 6.8372C66.0806 9.33974 67.4427 12.6646 67.4427 16.2025C67.4427 19.7404 66.0777 23.0653 63.6394 25.5264L57.8323 30.9456C55.9481 32.8122 52.7194 32.8417 50.771 30.916L45.031 25.5648C42.5548 23.0623 41.1927 19.7374 41.1927 16.1995C41.1927 12.6617 42.5577 9.33974 45.031 6.8372Z" fill="#FFB703"></path></g></svg>
                          </div>
                        </div>
                        <div class="box-body">
                          <h3 class="elementskit-info-box-title">{{ settings['info_address_title'] || 'Our Location' }}</h3>
                          <p>{{ companyInfo()?.company_address || settings['address'] }}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              }

              <!-- Image Card -->
              <div class="elementor-element elementor-element-48600bf at-image-animation at-animation-image-none elementor-widget elementor-widget-image" data-id="48600bf" data-element_type="widget" data-e-type="widget" data-widget_type="image.default">
                <div class="elementor-widget-container">
                  <img loading="lazy" decoding="async" width="301" height="420" src="assets/images/builtup/contact-info-img.png" class="attachment-full size-full" alt="Contact Us">
                </div>
              </div>
            </div>

            <!-- Form section -->
            <div class="elementor-element elementor-element-f8fca35 e-con-full e-flex e-con e-child animated fadeInUp" data-id="f8fca35" data-element_type="container" data-e-type="container">
              <div class="elementor-element elementor-element-49c625f at-heading-animation at-animation-heading-none elementor-widget elementor-widget-heading" data-id="49c625f" data-element_type="widget" data-e-type="widget" data-widget_type="heading.default">
                <div class="elementor-widget-container">
                  <h3 class="elementor-heading-title elementor-size-default">{{ settings['tag'] || 'Contact us' }}</h3>				
                </div>
              </div>
              <div class="elementor-element elementor-element-91b6244 at-heading-animation at-animation-heading-style-3 elementor-widget elementor-widget-heading" data-id="91b6244" data-element_type="widget" data-e-type="widget" data-widget_type="heading.default">
                <div class="elementor-widget-container">
                  <h2 class="elementor-heading-title elementor-size-default">{{ settings['title'] || 'Get in touch with us' }}</h2>				
                </div>
              </div>
              <div class="elementor-element elementor-element-14ceed9 contact-form elementor-widget elementor-widget-elementskit-contact-form7" data-id="14ceed9" data-element_type="widget" data-e-type="widget" data-widget_type="elementskit-contact-form7.default">
                <div class="elementor-widget-container">
                  <div class="ekit-wid-con">
                    <div class="ekit-form">
                      <div class="wpcf7">
                        @if (isSubmitted()) {
                          <div class="wpcf7-response-output" aria-hidden="true" style="display: block; border: 2px solid #46b450;">
                            Thank you for your message. It has been sent.
                          </div>
                        } @else {
                          <form (ngSubmit)="onSubmit()" #contactForm="ngForm" class="wpcf7-form">
                            <div class="row">
                              <div class="form-group col-md-6 mb-4">
                                <p><span class="wpcf7-form-control-wrap"><input class="wpcf7-form-control wpcf7-text wpcf7-validates-as-required form-control" placeholder="Enter Your name" type="text" name="fullName" [(ngModel)]="formData.fullName" required></span></p>
                              </div>
                              <div class="form-group col-md-6 mb-4">
                                <p><span class="wpcf7-form-control-wrap"><input class="wpcf7-form-control wpcf7-email wpcf7-validates-as-required wpcf7-text wpcf7-validates-as-email form-control" placeholder="Enter Your email" type="email" name="email" [(ngModel)]="formData.email" required></span></p>
                              </div>
                              <div class="form-group col-md-6 mb-4">
                                <p><span class="wpcf7-form-control-wrap"><input class="wpcf7-form-control wpcf7-text wpcf7-validates-as-required form-control" placeholder="Phone number" type="text" name="phone" [(ngModel)]="formData.phone" required></span></p>
                              </div>
                              <div class="form-group col-md-6 mb-4">
                                <p><span class="wpcf7-form-control-wrap"><input class="wpcf7-form-control wpcf7-text wpcf7-validates-as-required form-control" placeholder="Subject" type="text" name="subject" [(ngModel)]="formData.subject"></span></p>
                              </div>
                              <div class="form-group col-md-12 mb-4">
                                <p><span class="wpcf7-form-control-wrap"><textarea cols="40" rows="10" class="wpcf7-form-control wpcf7-textarea form-control" placeholder="Message" name="message" [(ngModel)]="formData.message"></textarea></span></p>
                              </div>
                              <div class="col-md-12 form-btn">
                                <p><input class="wpcf7-form-control wpcf7-submit has-spinner btn-default" type="submit" value="Submit"></p>
                              </div>
                            </div>
                          </form>
                        }
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      font-family: 'DM Sans', 'Manrope', system-ui, sans-serif;
    }
  `]
})
export class BuiltupContactComponent implements OnInit {
  @Input() settings: Record<string, string> = {};
  @Input() data!: ContactSectionData | any;

  private readonly publicCtx = inject(PublicContextService);
  private readonly styleService = inject(BuiltupStyleService);
  private readonly elementRef = inject(ElementRef);
  readonly companyInfo = this.publicCtx.companyInfo;

  isSubmitted = signal(false);

  formData = {
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  };

  ngOnInit() {
    this.styleService.loadStyles(this.elementRef.nativeElement.shadowRoot);
  }

  onSubmit() {
    if (!this.formData.fullName || !this.formData.phone || !this.formData.email) return;
    this.isSubmitted.set(true);
  }
}
