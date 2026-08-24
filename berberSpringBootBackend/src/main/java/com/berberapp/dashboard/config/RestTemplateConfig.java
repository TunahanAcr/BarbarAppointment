package com.berberapp.dashboard.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

@Configuration // Bu bir ayar dosyası demek
public class RestTemplateConfig {

    @Bean // Bu objeyi yaratıp projenin hafızasında tut demek
    public RestTemplate restTemplate() {
        // İsteğin nasıl yapılacağını factory belirleyen sınıfı
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();

        // Node.js'e bağlanmayı denerken ne kadar bekleyeceğini belirliyoruz 5 sn
        factory.setConnectTimeout(5000);

        // Node.js'e bağlandıktan sonra, Node.js'in cevap vermesini (iyzico'yu beklemesi vb.) ne kadar bekleyeceğini belirliyoruz 15 sn
        factory.setReadTimeout(15000);

        // Bu ayarlar ile bir resttemplate oluşturup döndürüyoruz
        return new RestTemplate(factory);
    }
}
