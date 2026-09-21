package com.berberapp.dashboard.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

@Service
public class JwtService {
    // Application propertiesten secret keyi okur ve alttaki değişkene yapıştırır
    @Value("${jwt.secret}")
    private String secretKeyString;

    // Geçerlilik süresi ms cinsinden 7 günlük
    private static final long EXPIRATION_TIME = 7 * 24 * 60 * 60 * 1000 ;

    //  Java da key secret key bu şekilde bytelara çevirip key objesine dönüştürmek gerek
    private Key getSignInKey() {
        return Keys.hmacShaKeyFor(secretKeyString.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(String id, String name,String email, String barberId, String role, String staffId) {
        return Jwts.builder()
                .setSubject(email) // Tokenin sahibi
                .claim("id", id) // Veritabanındaki id bilgisi
                .claim("name", name) // İçine gömdük
                .claim("barberId", barberId) // İçine gömdüğümüz bilgi
                .claim("role", role )
                .claim("staffId", staffId)
                .setIssuedAt(new Date()) // Veriliş Tarihi
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(getSignInKey()) // İmzaladığımız gizli anahtar
                .compact();
    }

    // Tokenin içinden subjecti yani emaili çıkarır
    public Claims extractAllClaims(String token) {
        return Jwts.parserBuilder() // Şifrelenmiş tokeni geri açar
                .setSigningKey(getSignInKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public String extractEmail(String token) {
        return extractAllClaims(token).getSubject();
    }

    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }

    public String extractBarberId(String token) { return extractAllClaims(token).get("barberId", String.class);}

    // Token bizim imzamızla mı imzalanmış ve süresi dolmuş mu kontrolü
    public boolean isTokenValid(String token) {
        try {
            Jwts.parserBuilder().setSigningKey(getSignInKey()).build().parseClaimsJws(token); // Bir karakter bile değişmişse parseClaims hata fırlatır
            return true; // Hata yoksa
        }
        catch(Exception e) {
            return false; // Geçersiz token
        }
    }
}
