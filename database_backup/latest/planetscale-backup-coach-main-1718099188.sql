-- MySQL dump 10.13  Distrib 8.0.36, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: coach
-- ------------------------------------------------------
-- Server version	8.0.34-psdbproxy

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ '01379683-76fd-11ee-a6a8-42ac999f9659:1-240,
2012f40e-e6d5-11ee-b8ea-d2d3d284bc47:1-616,
29faa3e1-b69d-11ee-9178-529b1a3d08b4:1-40,
29fb25e7-b69d-11ee-9f75-221680ee3193:1-210,
2cd41ae4-f3c9-11ee-ae14-9a14998a1e1c:1-56,
3f0b019f-baa6-11ee-bed5-ea6a1923a890:1-104,
3f56f658-71ed-11ee-9c45-bae4b2373949:1-477,
66f00666-5360-11ee-bcea-e27c222ae89e:1-443,
6ea2a133-a118-11ee-a555-4aeb26a3fe5c:1-100,
7993fbfc-e158-11ee-816e-b23583e59a7a:1-40,
8ac33957-4a36-11ee-9f07-5a42b649239e:1-271,
9f2ad737-c2aa-11ee-9b28-820cb923cb1a:1-530,
9f3a4fbc-c2aa-11ee-866c-fe12c07e1511:1-262,
a9ae5ca3-8e21-11ee-9a14-a25b40d9009f:1-108,
adc9d2b1-27d4-11ef-964b-7e54af67823d:1-81,
c5f784b2-d7fd-11ee-9179-5666b4a94e82:1-97,
c68e68b4-190d-11ee-bbcc-8e123e385d03:1-960,
ce545d32-9a1f-11ee-86b3-aa86cb92df6b:1-121,
dd7f32b4-266d-11ee-befb-52598a9d8178:1-375,
dfd273d9-ded7-11ee-913e-1ebb8280da6a:1-263,
e1fc1529-017c-11ee-8871-2e85dd7af32a:1-500,
e446c491-95df-11ee-abed-a2b9e14d8f41:1-60,
e74548d2-897f-11ee-a81c-d243572eecc7:1-320,
ef2c9e07-6af1-11ee-89bc-166f48887dd1:1-134,
ef893a52-b1b3-11ee-8e74-8a538f7cf253:1-48,
ff0c130e-3d50-11ee-b793-ba03cb5adf13:1-61';

--
-- Table structure for table `Account`
--

DROP TABLE IF EXISTS `Account`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Account` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `provider` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `providerAccountId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `refresh_token` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `access_token` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `expires_at` int DEFAULT NULL,
  `token_type` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `scope` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_token` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `session_state` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Account_provider_providerAccountId_key` (`provider`,`providerAccountId`),
  KEY `Account_userId_idx` (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Account`
--

LOCK TABLES `Account` WRITE;
/*!40000 ALTER TABLE `Account` DISABLE KEYS */;
INSERT INTO `Account` VALUES ('cljy0vkto00022o1ffbqorv45','cljy0vk9700002o1fp4i2hl41','oauth','github','104759627',NULL,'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',NULL,'bearer','read:user,user:email',NULL,NULL);
INSERT INTO `Account` VALUES ('cljy1lde0000c2o1f7h5ge44k','cljy1lc5y000a2o1fnsy7mvlp','oauth','github','33294791',NULL,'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',NULL,'bearer','read:user,user:email',NULL,NULL);
INSERT INTO `Account` VALUES ('clks4y0ex00058050ojd0wg79','clks4xzw000038050wj4y38h5','oauth','google','107846941835763230593',NULL,'ya29.a0AbVbY6P1k7Zhj1AiMeLCJsUHfBoTXIlfyQWAUqGJGVXbMwCAuZuXsb0542AG8t7_r_8ho4ez1HJIg6dLbWOYrjT5lq3_TdFx2dESeneDht-A9hTEZxvIJiaV1pgkeUP9HnYvPJBgL4MqCD6WKvA1knLdt272aCgYKAeoSARESFQFWKvPlVdqOEX47O60y18GnEK4IhQ0163',1690888048,'Bearer','openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email','eyJhbGciOiJSUzI1NiIsImtpZCI6ImZkNDhhNzUxMzhkOWQ0OGYwYWE2MzVlZjU2OWM0ZTE5NmY3YWU4ZDYiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI4OTcwOTUxMzQyNzQtdjJtNXNzY3JuNW5udHR1Y2MyOGRwcW9xcmxqYzFvYXUuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI4OTcwOTUxMzQyNzQtdjJtNXNzY3JuNW5udHR1Y2MyOGRwcW9xcmxqYzFvYXUuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMDc4NDY5NDE4MzU3NjMyMzA1OTMiLCJoZCI6Im5ldWVua2lyY2hlbi5kbHJnLmRlIiwiZW1haWwiOiJmZWxpeC5nZWhyaW5nQG5ldWVua2lyY2hlbi5kbHJnLmRlIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsImF0X2hhc2giOiJiUnJCVVdFZEt3ck1uMXR2aTlnY3pBIiwibmFtZSI6IkZlbGl4IEdlaHJpbmciLCJwaWN0dXJlIjoiaHR0cHM6Ly9saDMuZ29vZ2xldXNlcmNvbnRlbnQuY29tL2EvQUFjSFR0ZEw2SDBCbk9qaERhTzZsWXJMQjJRRGJ5eXppTnBMczlLT0l3MHpsVTM2PXM5Ni1jIiwiZ2l2ZW5fbmFtZSI6IkZlbGl4IiwiZmFtaWx5X25hbWUiOiJHZWhyaW5nIiwibG9jYWxlIjoiZGUiLCJpYXQiOjE2OTA4ODQ0NDksImV4cCI6MTY5MDg4ODA0OX0.C-uSxP5AcrP0-yqW7vsqdbyM-VrxCqxsKWKl9wo6n4yuahT8RIJRYd74Ff-t73DBkNRNeyN5UBXI9taMR9lIW_fKajObgJkUjT97zzedRufAH1lY8q50Cw1cjCKdhO4nI0OZNpggEmkH8uc5mADhjw3nNX0Cq875_ATTdNCbxeuRoQvXLMd2hNszE8Ub0yV7yaVA1OE7bWqYkcFAXoglbHkKSBxIHYuyWzweUomfjM_2xz_RIYXBrKi07L-Hs4SK-Pn9SQ5GAwo8ISqbFcTXqmeFJHc9eaQQAqHsvDu_eMSIlsqq5Ze0780gH71e34d5C_LRUETVn4Zj6qHExzEwVA',NULL);
INSERT INTO `Account` VALUES ('cll9va0ub00062o46s1d45w4z','clks4xzw000038050wj4y38h5','oauth','google','105552498844613353328',NULL,'ya29.a0AfB_byC1KEdTzUs6yRflCWej5tqlEO5ZbQhaFvQu8e7cSoPRVgpNVHPBMSgGyquU1sJrUyxGaWLib0omZQZLrqsW-TQ58A7Yr3LNeiixsTJUkdfbuhieti7nMEJMLHOHmRPhK_ScsmNoKuLf0oOIBpAZ8uNlaCgYKAcwSARMSFQHsvYlsKKZdSXpZVfdoxPo9Ptvytw0163',1691960205,'Bearer','openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email','eyJhbGciOiJSUzI1NiIsImtpZCI6IjkxMWUzOWUyNzkyOGFlOWYxZTlkMWUyMTY0NmRlOTJkMTkzNTFiNDQiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI4OTcwOTUxMzQyNzQtdjJtNXNzY3JuNW5udHR1Y2MyOGRwcW9xcmxqYzFvYXUuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI4OTcwOTUxMzQyNzQtdjJtNXNzY3JuNW5udHR1Y2MyOGRwcW9xcmxqYzFvYXUuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMDU1NTI0OTg4NDQ2MTMzNTMzMjgiLCJlbWFpbCI6Imdvb2dsZUBmZWxpeC1nZWhyaW5nLmRlIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsImF0X2hhc2giOiJlNW95SnlhWmN5ZmF3RnVzd0FjMlhRIiwibmFtZSI6IkZlbGl4IEdlaHJpbmciLCJwaWN0dXJlIjoiaHR0cHM6Ly9saDMuZ29vZ2xldXNlcmNvbnRlbnQuY29tL2EvQUFjSFR0ZWZXVVVHYTJFcXJEYTA2cGsycEFhLXNEVTNvUjF6UTRhNGg2akN0dWZiPXM5Ni1jIiwiZ2l2ZW5fbmFtZSI6IkZlbGl4IiwiZmFtaWx5X25hbWUiOiJHZWhyaW5nIiwibG9jYWxlIjoiZGUiLCJpYXQiOjE2OTE5NTY2MDYsImV4cCI6MTY5MTk2MDIwNn0.cI4tZWXm8R76120W27OS4lmHZqSTBl5Xxb8AMnbzeuEKyos-r_VAsFfS8KYm_CwilfYdcmtj6VzdPzVoQcVR72ay7wKilbjhhiFIZ37ydUVaLrpMOGp0eL9N0c2qDTsuWxOy9Ij_SA6Cg9F5bCli76i9n5_rjdimH6MWx8wr4wexME6jSQPwbPy5sRnNAEYTtz_Hh-NZoCfSlzAx6jVr01UpvtqJSeSpFlD8wHVv-SsKYSQlWBr2kwjNRuigLMhZMt_IaxLao5FVt9wr9qvvOP2GmZfyK7ankyNig6A5Kyz2Do2X-oaDff0CQ9ycjUCIBgykBhpXVMWXMDnmuBRlZQ',NULL);
INSERT INTO `Account` VALUES ('clmer5bq20002mc0fp3ec9z7l','clmer5a8f0000mc0fjqyukx9l','oauth','google','105824685561545837433',NULL,'ya29.a0AfB_byAPzGwp_o_oNDYnFrLjPzjpuJQjK7SHmCXozImoOEM_DSA2SCPmPeZTrM-CZnqNbSB56t8tdrHznnpk_rODceTVZZSP2JnMXunTKNYNPXbv6dwbc71FylyIds2tnXejnORQY81Sp6v2r5g7lDit3R0HypaijgaCgYKAd4SARISFQGOcNnCDzcvIb968goMGxlp_kHD1A0169',1694432378,'Bearer','openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email','eyJhbGciOiJSUzI1NiIsImtpZCI6IjgzOGMwNmM2MjA0NmMyZDk0OGFmZmUxMzdkZDUzMTAxMjlmNGQ1ZDEiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI4OTcwOTUxMzQyNzQtdjJtNXNzY3JuNW5udHR1Y2MyOGRwcW9xcmxqYzFvYXUuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI4OTcwOTUxMzQyNzQtdjJtNXNzY3JuNW5udHR1Y2MyOGRwcW9xcmxqYzFvYXUuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMDU4MjQ2ODU1NjE1NDU4Mzc0MzMiLCJoZCI6Im5ldWVua2lyY2hlbi5kbHJnLmRlIiwiZW1haWwiOiJjaHJpc3RpYW5lLnNjaGlub3JAbmV1ZW5raXJjaGVuLmRscmcuZGUiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwiYXRfaGFzaCI6ImwtT1Z0SVQ0MmFNY2Y3N002SEIySnciLCJuYW1lIjoiQ2hyaXN0aWFuZSBTY2hpbm9yIiwicGljdHVyZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0lJZnpiTGJVMlpZQlBXNmJlMGgxQ0FXSHBmX1BMVUk5UER1LVF4dHhwZD1zOTYtYyIsImdpdmVuX25hbWUiOiJDaHJpc3RpYW5lIiwiZmFtaWx5X25hbWUiOiJTY2hpbm9yIiwibG9jYWxlIjoiZGUiLCJpYXQiOjE2OTQ0Mjg3NzksImV4cCI6MTY5NDQzMjM3OX0.cP8ki4zQ0TuUxoFgacx5TtPUz-gI6BOSsZFO_mOe6ki1WkFJObL2qFEd47Poy6l5EM7c-7YkEvI5iSnEUVyNdMvmfjb_MleZCTIH9duvyjXQVAopOcTotGQAj_AHSiM5UgT8bKKh3Qaeb0mgdKikEYX8EqHCoalJ5EwEJZ6HeXAPy0YawTKCImOJ4cEYTy_8t7AxYFPki__6ZtTWIRS52Vm4cRDrEZWvQSvxKSWGpYJpMu-2rIBL2RnIiADrgDISopMquQ9gWGsxhOIsXeZNbW8jm_RnF7Acq4Bpmv9HmIAfc2urmt_kjEWPR3ZLz8ZpHBBBzaEf06FmB9_-NpfTFA',NULL);
INSERT INTO `Account` VALUES ('clmer5ufb0006mc0f13yv3t7x','clmer5a8f0000mc0fjqyukx9l','oauth','google','101160964490455541909',NULL,'ya29.a0AfB_byCDHWTF_zB45N4k5kqyP5wQGy38ZAVYl_ToWZVXBglPuNAw-0H8hBH1c_uMqOrV6LI4SfLfbWD8WW77vmTmIAUEw0C3UoiynIPzhCEb4GI_nEF0HnZM1uXZQqnYnorMaFdCisSW9Q2VFkkuTLrh88W0sXvmRQaCgYKAYESARMSFQGOcNnCMw8Vom4dMPL03qfk4K4DgQ0169',1694432404,'Bearer','openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email','eyJhbGciOiJSUzI1NiIsImtpZCI6IjgzOGMwNmM2MjA0NmMyZDk0OGFmZmUxMzdkZDUzMTAxMjlmNGQ1ZDEiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI4OTcwOTUxMzQyNzQtdjJtNXNzY3JuNW5udHR1Y2MyOGRwcW9xcmxqYzFvYXUuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI4OTcwOTUxMzQyNzQtdjJtNXNzY3JuNW5udHR1Y2MyOGRwcW9xcmxqYzFvYXUuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMDExNjA5NjQ0OTA0NTU1NDE5MDkiLCJlbWFpbCI6ImNocmlzdGlhbmUuc2NoaW5vckBnbWFpbC5jb20iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwiYXRfaGFzaCI6IkpFM05nNlFTVFFOVFI2d1RVZklEdmciLCJuYW1lIjoiQ2hyaXN0aWFuZSBTY2hpbm9yIiwicGljdHVyZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0o5VnNiNFoxRF9rbEl6TGRZRVVZV0gzc01fR1NsQmdLWEFfRW9BX0tFaz1zOTYtYyIsImdpdmVuX25hbWUiOiJDaHJpc3RpYW5lIiwiZmFtaWx5X25hbWUiOiJTY2hpbm9yIiwibG9jYWxlIjoiZGUiLCJpYXQiOjE2OTQ0Mjg4MDUsImV4cCI6MTY5NDQzMjQwNX0.SmNyIzMA0nwAPZ-7O4ywHiEuO7wjzF3R-FSnuxBKrcTb2WcIuJB53fTLEuZxrZ-r415hD_0n-NhEE1nFM9XEJorHq-kslu1skqkGhHOmydnJdN0tO4wdk4zM_F7fh1zn5GV9t7MSqeIqPikA08_uPChehUcAcuZrOnW7urow_1fY2pNpOd6Xs45aT_BeaoCDdJcz9wFwmtltdwU0miTB4vtdJXlkiBytxYJPyY8iSfBYbVDI0aqAZpK4FrLZ_X3WamAScoIt4R0iH9tlxSDJlGCEKnM3V9HbUGomwwJ6Ovlcl4zL3O_2JoFenK9vGCtsEzwHpNUBGonwryoqjBM1tQ',NULL);
INSERT INTO `Account` VALUES ('clp8sicx40002l50f80dtg3oj','clp8sibf40000l50f94q0mnng','oauth','google','101946350170074056264',NULL,'ya29.a0AfB_byCElFIT-jjJdshh_Src3mAJd-eBlJEhNy9YL2YknBi7YdnaYb8gfDjsoVqsHvWG74-PY_7jqxisZS-vqzTmhNlbkeZ36YUaflrycs3QDQ-j3OID0GwVreA2N1Q0iYgf_hkW2ufMwRLWTIgPyVxrEzAUyID73Tw5aCgYKAUMSARISFQHGX2Mi7Ng-eTvmVwcTvH0Fpu0DAw0171',1700602216,'Bearer','https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile openid','eyJhbGciOiJSUzI1NiIsImtpZCI6IjBlNzJkYTFkZjUwMWNhNmY3NTZiZjEwM2ZkN2M3MjAyOTQ3NzI1MDYiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI4OTcwOTUxMzQyNzQtdjJtNXNzY3JuNW5udHR1Y2MyOGRwcW9xcmxqYzFvYXUuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI4OTcwOTUxMzQyNzQtdjJtNXNzY3JuNW5udHR1Y2MyOGRwcW9xcmxqYzFvYXUuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMDE5NDYzNTAxNzAwNzQwNTYyNjQiLCJlbWFpbCI6ImthdGhpODdoQGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJhdF9oYXNoIjoiYWtCSjhiUVJ2M0JSbGMyTU9NNWZCZyIsIm5hbWUiOiJLYXRoYXJpbmEgR2VocmluZyIsInBpY3R1cmUiOiJodHRwczovL2xoMy5nb29nbGV1c2VyY29udGVudC5jb20vYS9BQ2c4b2NMSm1qa2pUSFRFRFhKRXp6dXpHQnYxWGQ4c2dXTDR4RWtHeFM4WHZrb0Q9czk2LWMiLCJnaXZlbl9uYW1lIjoiS2F0aGFyaW5hIiwiZmFtaWx5X25hbWUiOiJHZWhyaW5nIiwibG9jYWxlIjoiZGUiLCJpYXQiOjE3MDA1OTg2MTcsImV4cCI6MTcwMDYwMjIxN30.KsDZb6WBinS5dWSSRk9mX9rXNgia2yeBGwyPOWrFpj4ytNy0wxn-GqNIlgH3UjBF9JTZpr0RkCuRlhtSTeKoqbGJ4i0cZtShkeSbF1law2a-hYBgE9aoODPEiWJuq5aa80e1nd_IVgRmENdo7zRpHwXNAu9V0TAdv_g8UxXMBb0LJ7P_iOvS9vzAdPuQJFmJuNKymmICHTklYVH2Va7H2IXqnanc-IIo8uWCanyrhxSbA8jrBHaqUF0L2mJ00SShuz2mRsbYbSw1pUH7q8Rmo3TfnbCbfOS_wpwxGwJBkgOG3rjoaF3WD4wkv4p4FoLd-oSGs5hWoPuU3T8GqFlG5w',NULL);
/*!40000 ALTER TABLE `Account` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Address`
--

DROP TABLE IF EXISTS `Address`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Address` (
  `id` int NOT NULL AUTO_INCREMENT,
  `addressLine1` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `addressLine2` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `zipCode` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `country` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Address`
--

LOCK TABLES `Address` WRITE;
/*!40000 ALTER TABLE `Address` DISABLE KEYS */;
INSERT INTO `Address` VALUES (1,'Schweringhook 18','','48607','Ochtrup','');
INSERT INTO `Address` VALUES (2,'Eschstraße 25','','48607','Ochtrup','');
INSERT INTO `Address` VALUES (3,'Dietrich-Bonhoeffer-Straße 24','','48607','Ochtrup','');
INSERT INTO `Address` VALUES (4,'','','','','');
INSERT INTO `Address` VALUES (5,'Schützenstraße 25a','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (6,'','','','','');
INSERT INTO `Address` VALUES (7,'','','','','');
INSERT INTO `Address` VALUES (8,'','','','','');
INSERT INTO `Address` VALUES (9,'','','','','');
INSERT INTO `Address` VALUES (10,'Mohringhook 11','','48607','Ochtrup','');
INSERT INTO `Address` VALUES (11,'Bonhoefferstraße 7','','48493','Wettringen','');
INSERT INTO `Address` VALUES (12,'Wilhelm Busch Straße 18a','','48493','Wettringen','');
INSERT INTO `Address` VALUES (13,'','','','','');
INSERT INTO `Address` VALUES (14,'','','','','');
INSERT INTO `Address` VALUES (15,'','','','','');
INSERT INTO `Address` VALUES (16,'','','','','');
INSERT INTO `Address` VALUES (17,'','','','','');
INSERT INTO `Address` VALUES (18,'','','','','');
INSERT INTO `Address` VALUES (19,'','','','','');
INSERT INTO `Address` VALUES (20,'','','','','');
INSERT INTO `Address` VALUES (21,'','','','','');
INSERT INTO `Address` VALUES (22,'Wettringer Straße 92','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (23,'Landersum 16','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (24,'','','','','');
INSERT INTO `Address` VALUES (25,'','','','','');
INSERT INTO `Address` VALUES (26,'','','','','');
INSERT INTO `Address` VALUES (27,'','','','','');
INSERT INTO `Address` VALUES (28,'','','','','');
INSERT INTO `Address` VALUES (29,'','','','','');
INSERT INTO `Address` VALUES (30,'','','','','');
INSERT INTO `Address` VALUES (31,'','','','','');
INSERT INTO `Address` VALUES (32,'','','','','');
INSERT INTO `Address` VALUES (33,' Friedenstraße 24','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (34,'Frielingsweg 2a','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (35,'Mühlenstiege 26','','48493','Wettringen','');
INSERT INTO `Address` VALUES (36,'Willy-Brandt-Straße 4','','48493','Wettringen','');
INSERT INTO `Address` VALUES (37,'Anne-Frank-Ring 130','','48565','Steinfurt','');
INSERT INTO `Address` VALUES (38,'Friedenstraße 45','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (39,'Anne-Frank-Ring 130','','48565','Steinfurt','');
INSERT INTO `Address` VALUES (40,'Kettelerstraße 16','','48493','Wettringen','');
INSERT INTO `Address` VALUES (41,'Vollenbrok 19','','48493','Wettringen','');
INSERT INTO `Address` VALUES (42,'Droste-Hülshoff-Str. 29','','48493','Wettringen','');
INSERT INTO `Address` VALUES (43,'Am Offlumer See 6a','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (44,'Am Offlumer See 6a','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (45,'Andorf 19','','48493','Wettringen','');
INSERT INTO `Address` VALUES (46,'Offlumer Straße 40','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (47,'Bahnhofstraße 28','','48493','Wettringen','');
INSERT INTO `Address` VALUES (48,'Mohringhook 11','','48607','Ochtrup','');
INSERT INTO `Address` VALUES (49,'Frielingsweg 5','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (50,'Frielingsweg 5','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (51,'Welberger Damm 46','','48493','Wettringen','');
INSERT INTO `Address` VALUES (52,'Maxhafen 42','','48493','Wettringen','');
INSERT INTO `Address` VALUES (53,'Dorfbauerschaft 43','','48493','Wettringen','');
INSERT INTO `Address` VALUES (54,'Vechtestraße 20','','48607','Ochtrup','');
INSERT INTO `Address` VALUES (55,'Prozessionsweg 16','','48493','Wettringen','');
INSERT INTO `Address` VALUES (56,'Klein-Haddorf 1','','48493','Wettringen','');
INSERT INTO `Address` VALUES (57,'Prozessionsweg 16','','48493','Wettringen','');
INSERT INTO `Address` VALUES (58,'Beethovenstraße 15','','48282','Emsdetten','');
INSERT INTO `Address` VALUES (59,'Roggenkamp 4','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (60,'Franz-Sellhorst-Straße 12','','48432','Rheine','');
INSERT INTO `Address` VALUES (61,'Theodor-Storm-Straße 29','','48493','Wettringen','');
INSERT INTO `Address` VALUES (62,'Werninghoker Straße 67 ','','48493','Wettringen','');
INSERT INTO `Address` VALUES (63,'Am Mesterkamp 42','','48493','Wettringen','');
INSERT INTO `Address` VALUES (64,'Werninghoker Straße 67','','48493','Wettringen','');
INSERT INTO `Address` VALUES (65,'Roggenkamp 20','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (66,'Kettelerstraße 3','','48493','Wettringen','');
INSERT INTO `Address` VALUES (67,'Welberger Damm 34','','48493','Wettringen','');
INSERT INTO `Address` VALUES (68,'Gronauer Straße 45','','48607','Ochtrup','');
INSERT INTO `Address` VALUES (69,'Merschkamp 3','','48485','Neuenkirchen','');
INSERT INTO `Address` VALUES (70,'Welberger Damm 34','','48493','Wettringen','');
/*!40000 ALTER TABLE `Address` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Athlete`
--

DROP TABLE IF EXISTS `Athlete`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Athlete` (
  `id` int NOT NULL AUTO_INCREMENT,
  `organizationId` int NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dateOfBirth` date DEFAULT NULL,
  `gender` enum('MALE','FEMALE','OTHER','UNKNOWN') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNKNOWN',
  `trainingGroupId` int DEFAULT NULL,
  `passportPhotoKey` varchar(1024) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `addressId` int DEFAULT NULL,
  `archived` tinyint(1) NOT NULL DEFAULT '0',
  `orgEntryDate` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `Athlete_organizationId_idx` (`organizationId`),
  KEY `Athlete_trainingGroupId_idx` (`trainingGroupId`),
  KEY `Athlete_addressId_idx` (`addressId`)
) ENGINE=InnoDB AUTO_INCREMENT=169 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Athlete`
--

LOCK TABLES `Athlete` WRITE;
/*!40000 ALTER TABLE `Athlete` DISABLE KEYS */;
INSERT INTO `Athlete` VALUES (1,2,'Ida Gehring','2015-05-05','FEMALE',1,'organizations/2/athletes/1/rru4c8sinlzj16luqr98kpvv.jpeg',1,0,'2017-01-08');
INSERT INTO `Athlete` VALUES (2,2,'Paula-Lisa Otte','2015-04-16','FEMALE',1,'organizations/2/athletes/2/hphnfu9orqci6yh392be5tpd.jpeg',2,0,'2022-01-25');
INSERT INTO `Athlete` VALUES (3,2,'Lana Röwert','2015-06-06','FEMALE',1,'organizations/2/athletes/3/a1z7gv03ilrurvs704a1mkxf.jpeg',NULL,0,NULL);
INSERT INTO `Athlete` VALUES (4,2,'Marie Hoffmann','2015-10-02','FEMALE',1,'organizations/2/athletes/4/bdbsxw3nqioyfzxcet63q0pb.jpeg',66,0,'2022-04-06');
INSERT INTO `Athlete` VALUES (5,2,'Pia Dinkhoff','2015-09-20','FEMALE',1,'organizations/2/athletes/5/jfk0yyepndkskaf9wiy0qxcu.jpeg',51,0,'2023-02-10');
INSERT INTO `Athlete` VALUES (6,2,'Maira Linnemann','2015-05-16','FEMALE',1,'organizations/2/athletes/6/xf94ior3vl2flrqp6uaxr67y.jpeg',64,0,'2019-09-01');
INSERT INTO `Athlete` VALUES (7,2,'Lilli Vornholt','2015-10-13','FEMALE',1,'organizations/2/athletes/7/xgbeuaga9wx6cm6zdjy4hbqd.jpeg',35,0,'2021-12-30');
INSERT INTO `Athlete` VALUES (8,2,'Anna Oelerich','2015-07-07','FEMALE',1,'organizations/2/athletes/8/gi63g9idcmu8eouy3wk64moy.jpeg',3,0,'2022-02-03');
INSERT INTO `Athlete` VALUES (9,2,'Ole Schulte-Sutrum','2014-06-15','MALE',NULL,'organizations/2/athletes/9/ixbginmpx4xyvv1kclkmadwt.jpeg',48,0,'2021-11-10');
INSERT INTO `Athlete` VALUES (10,8,'Katharina Gehring ','1987-04-30','FEMALE',NULL,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (12,13,'Jannis Schinor','2012-02-04','MALE',NULL,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (13,2,'Mailin Rüschoff','2015-08-16','FEMALE',NULL,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (14,2,'Hannes Hüwe','2015-06-19','MALE',NULL,'organizations/2/athletes/14/o5x9i1locv0mrhbchmn1vjl2.jpeg',36,0,'2023-02-08');
INSERT INTO `Athlete` VALUES (15,2,'Luke Westhoff','2017-02-26','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (16,2,'Elias Sanders','2017-06-12','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (17,2,'Jon Weßling','2017-01-25','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (18,2,'Oskar Rottewert','2017-01-19','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (19,2,'Oskar Gehring','2017-07-20','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (20,2,'Jonah Knüpp','2017-10-14','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (21,2,'Jonas Ley','2017-05-16','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (22,2,'Ida Zurich','2017-03-17','FEMALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (23,2,'Anton Otte','2017-05-26','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (24,2,'Romy Kleine','2017-04-18','FEMALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (25,2,'Finn Henry Enghusen','2017-05-06','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (26,2,'Thilo Rüschoff','2017-12-08','MALE',2,NULL,4,0,NULL);
INSERT INTO `Athlete` VALUES (27,2,'Lenn Harink','2017-08-22','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (28,2,'Milo Schulze Samberg','2017-04-05','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (29,2,'Katharina Möllers','2017-07-09','FEMALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (30,2,'Leo Holtmann','2017-01-31','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (31,2,'Jonas Lehmann','2017-05-01','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (32,2,'Sufia Almeida Sampaio','2017-08-17','FEMALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (33,2,'Leyla Alyna Aboustayty','2017-07-17','FEMALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (34,2,'Fritzi Raue','2017-03-25','FEMALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (35,2,'Matti Schnieders','2017-12-28','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (36,2,'Jonn Gude','2017-06-26','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (37,2,'Marie Luise Heines','2017-03-15','FEMALE',2,NULL,67,0,'2024-01-01');
INSERT INTO `Athlete` VALUES (38,2,'Henriette Averesch','2017-01-30','FEMALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (39,2,'Ole Jürriens','2013-07-13','MALE',9,'organizations/2/athletes/39/jhwbwxc7n4oijiipranuk75e.jpeg',5,0,'2022-01-01');
INSERT INTO `Athlete` VALUES (40,2,'Titus Spenrath','2013-07-29','MALE',9,'organizations/2/athletes/40/l6xzkm5xjxd877fc6ynmd0p5.jpeg',50,0,'2019-09-29');
INSERT INTO `Athlete` VALUES (41,2,'Phil Tappe','2013-05-02','MALE',9,'organizations/2/athletes/41/rj29et6jabckzfqplo5st3kn.jpeg',40,0,'2019-10-08');
INSERT INTO `Athlete` VALUES (42,2,'Vince Schlätker','2013-02-07','MALE',9,'organizations/2/athletes/42/ec1rtglxcxzuymbvtdzopgba.jpeg',56,0,'2019-01-15');
INSERT INTO `Athlete` VALUES (43,2,'Mara Essing','2013-12-23','FEMALE',9,'organizations/2/athletes/43/zqxod158clyxbze83saa3ycs.jpeg',44,0,'2020-02-01');
INSERT INTO `Athlete` VALUES (44,2,'Milla Essing','2013-12-23','FEMALE',9,'organizations/2/athletes/44/uk9alxsmzs05q1epm208i5zr.jpeg',43,0,'2020-02-01');
INSERT INTO `Athlete` VALUES (45,2,'Annika Johannigmann','2014-03-20','FEMALE',9,'organizations/2/athletes/45/asvseltwkb7m9yhe6uyfv6zx.jpeg',69,0,'2020-01-27');
INSERT INTO `Athlete` VALUES (46,2,'Mia Fellenberg','2013-12-14','FEMALE',9,'organizations/2/athletes/46/knpotnc7ektdbuk7ef21rxwx.jpeg',46,0,'2022-01-31');
INSERT INTO `Athlete` VALUES (47,2,'Mats Oberste-Wilms','2007-05-15','MALE',10,NULL,6,0,NULL);
INSERT INTO `Athlete` VALUES (48,2,'Bennet Kempers','2009-07-21','MALE',10,'organizations/2/athletes/48/cn1dlg6ereqo5nkvb94yx5p7.jpeg',68,0,'2015-10-26');
INSERT INTO `Athlete` VALUES (49,2,'David Attermeyer','2007-02-25','MALE',10,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (50,2,'Malon Kauling','2006-10-02','MALE',10,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (51,2,'Max Schneider','2008-07-01','MALE',10,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (52,2,'Lennart Kastner','2008-06-12','MALE',10,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (53,2,'Mika Oberste-Wilms','2004-08-26','MALE',12,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (54,2,'Jona Zabel','2009-05-02','MALE',12,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (55,2,'Mika Harnos','2006-08-13','MALE',11,'organizations/2/athletes/55/cv2nt32noa45ldf0hnxpw2tv.jpeg',14,0,NULL);
INSERT INTO `Athlete` VALUES (56,2,'Christina Tübing','2009-08-22','FEMALE',11,NULL,13,0,NULL);
INSERT INTO `Athlete` VALUES (57,2,'Pia Schulte-Sutrum','2007-10-15','FEMALE',11,NULL,17,0,NULL);
INSERT INTO `Athlete` VALUES (58,2,'Lene Schulte-Sutrum','2010-09-02','FEMALE',11,'organizations/2/athletes/58/b85nhq08x2lszm6l7bwhqqbi.jpeg',10,0,'2016-01-01');
INSERT INTO `Athlete` VALUES (59,2,'Nina Löcken','2010-08-14','FEMALE',11,NULL,9,0,NULL);
INSERT INTO `Athlete` VALUES (60,2,'Mona Schumacher',NULL,'FEMALE',11,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (61,2,'Eva Steenblock',NULL,'FEMALE',11,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (62,2,'Anna Hilbers',NULL,'FEMALE',11,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (63,2,'Lukas Schinor','2016-04-12','MALE',5,'organizations/2/athletes/63/mxqjfzlydv4jrnetfwmcwf2s.jpeg',37,0,'2023-08-02');
INSERT INTO `Athlete` VALUES (64,2,'Frieda Schenk','2016-01-31','FEMALE',5,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (65,2,'Ben Linnemann ','2016-08-05','MALE',5,'organizations/2/athletes/65/uep2499yml8xsx3ychg1ojzc.jpeg',57,0,'2024-01-01');
INSERT INTO `Athlete` VALUES (66,2,'Mariella Feemers','2016-05-08','FEMALE',5,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (67,2,'Mira Engels',NULL,'FEMALE',5,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (68,2,'Mattheo Schoo',NULL,'MALE',5,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (69,2,'Alexandra Oude Kempers','2016-05-03','FEMALE',5,NULL,16,0,NULL);
INSERT INTO `Athlete` VALUES (70,2,'Hannah Oude Kempers','2016-05-02','FEMALE',5,NULL,15,0,NULL);
INSERT INTO `Athlete` VALUES (71,2,'Jonathan Evers','2016-02-19','MALE',5,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (72,2,'Marlene Evers','2016-02-19','FEMALE',5,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (73,2,'Finn Sanders ','2016-02-27','MALE',NULL,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (74,2,'Ida Blümer',NULL,'FEMALE',5,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (75,2,'Joop Essing','2016-07-03','MALE',5,'organizations/2/athletes/75/w16kb9sxlfk20d9g2d07ftc2.jpeg',23,0,'2023-02-08');
INSERT INTO `Athlete` VALUES (76,2,'Joop Essing',NULL,'MALE',5,NULL,NULL,1,NULL);
INSERT INTO `Athlete` VALUES (77,2,'Minna Kiewe','2016-03-15','FEMALE',5,'organizations/2/athletes/77/e1o3n3sahu15eiqxexq3d1x3.jpeg',22,0,'2022-12-06');
INSERT INTO `Athlete` VALUES (78,2,'Milla Kiewe',NULL,'FEMALE',5,NULL,NULL,1,NULL);
INSERT INTO `Athlete` VALUES (79,2,'Marlene Niehues-Bernd','2016-01-31','FEMALE',5,NULL,26,0,NULL);
INSERT INTO `Athlete` VALUES (80,2,'Nico Geisler','2014-03-06','FEMALE',4,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (81,2,'Luca Voss','2013-07-09','MALE',4,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (82,2,'Anna Voss','2015-01-17','FEMALE',4,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (83,2,'Ronja Raue','2015-09-04','FEMALE',4,'organizations/2/athletes/83/qyuzlf2dlxw0bborpbanwrsk.jpeg',52,0,'2024-01-01');
INSERT INTO `Athlete` VALUES (84,2,'Alexandra Abramov','2015-08-29','FEMALE',4,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (85,2,'Pepe Rauße','2015-09-29','MALE',4,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (86,2,'Ferdinand Möllers','2015-04-06','MALE',4,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (87,2,'Sofiia Naboka','2015-01-06','FEMALE',4,NULL,32,0,NULL);
INSERT INTO `Athlete` VALUES (88,2,'Luca Schwienheer','2014-11-09','MALE',7,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (89,2,'Fenna Wesseling','2014-11-14','FEMALE',7,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (90,2,'Malte Lansmann','2014-05-10','MALE',6,'organizations/2/athletes/90/ppo6fy50iyf5f0dlk7186cac.jpeg',65,0,'2022-05-12');
INSERT INTO `Athlete` VALUES (91,2,'Florian Linnemann','2013-09-13','MALE',6,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (92,2,'Simon Ewering','2013-10-14','MALE',6,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (93,2,'Toni Linnemann','2014-09-09','MALE',6,'organizations/2/athletes/93/nqsukcyxuvuucyprahodo7fm.jpeg',55,0,'2021-11-05');
INSERT INTO `Athlete` VALUES (94,2,'Luis Evelt ','2014-08-19','MALE',6,'organizations/2/athletes/94/nz90m0o3qrb96uqpai9063i6.jpeg',63,0,'2022-01-25');
INSERT INTO `Athlete` VALUES (95,2,'Jeroen Millinger','2015-03-25','MALE',6,NULL,21,0,NULL);
INSERT INTO `Athlete` VALUES (96,2,'Emilie Heines','2014-10-29','FEMALE',6,NULL,70,0,'2024-01-01');
INSERT INTO `Athlete` VALUES (97,2,'Luca Baldog','2014-03-05','MALE',6,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (98,2,'Jannis Schinor','2012-02-04','MALE',8,'organizations/2/athletes/98/pe16hrn64dwkvql13panmm4g.jpeg',39,0,'2023-02-08');
INSERT INTO `Athlete` VALUES (99,2,'Henning Rösler','2011-12-12','MALE',8,'organizations/2/athletes/99/ba08d8346unzp1ye99xylzqu.jpeg',61,0,'2019-04-01');
INSERT INTO `Athlete` VALUES (100,2,'Jacob Kraft','2012-05-23','MALE',8,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (101,2,'Jonas Homann','2012-01-19','MALE',8,'organizations/2/athletes/101/qyfli3cm7fb3n8919yo9bi3v.jpeg',60,0,'2019-09-28');
INSERT INTO `Athlete` VALUES (102,2,'Lotta Linnemann ','2011-04-05','FEMALE',8,'organizations/2/athletes/102/ptfpgx36tpgb8s0tc8llt8ez.jpeg',62,0,'2011-04-05');
INSERT INTO `Athlete` VALUES (103,2,'Julian Linnemann ','2011-01-03','MALE',8,'organizations/2/athletes/103/ybr2f7pskf445svdre6tknew.jpeg',41,0,'2018-01-01');
INSERT INTO `Athlete` VALUES (104,2,'Philipp Rehr','2011-09-06','MALE',8,'organizations/2/athletes/104/o8igfyjx079pngil8tjg5dex.jpeg',53,0,'2018-02-01');
INSERT INTO `Athlete` VALUES (105,2,'Enno Puttkammer','2016-09-26','MALE',5,NULL,8,0,NULL);
INSERT INTO `Athlete` VALUES (106,2,'Enno Puttkammer',NULL,'MALE',5,NULL,NULL,1,NULL);
INSERT INTO `Athlete` VALUES (107,2,'Dana Flege',NULL,'FEMALE',5,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (108,2,'Tom Zuhors ','2015-08-17','MALE',4,NULL,7,0,NULL);
INSERT INTO `Athlete` VALUES (109,2,'Maximilian Lauen','2015-12-10','MALE',4,'organizations/2/athletes/109/fjsmmbqven9b0j2n6qi4gvzn.jpeg',42,0,'2023-05-12');
INSERT INTO `Athlete` VALUES (110,2,'Hauke Albers','2015-06-24','MALE',4,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (111,2,'Pepe Andre Harink','2015-07-01','MALE',4,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (112,2,'Jona Geerds','2013-02-08','MALE',7,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (113,2,'Annemarie Klöckner','2014-08-05','FEMALE',6,'organizations/2/athletes/113/yvftvu0lji76xu122andjhv1.jpeg',33,0,'2022-04-05');
INSERT INTO `Athlete` VALUES (114,2,'Fabienne Wenning','2013-08-26','FEMALE',6,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (115,2,'Johannes Mense','2014-06-17','MALE',6,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (116,2,'Simon Evelt','2013-10-14','MALE',6,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (117,2,'Lukas Schoo','2014-07-05','MALE',6,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (118,2,'Malin Ahlers',NULL,'FEMALE',7,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (119,2,'Malin Ahlers',NULL,'FEMALE',7,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (120,2,'Simeon Dolleck','2012-02-20','MALE',8,NULL,11,0,'2024-01-01');
INSERT INTO `Athlete` VALUES (121,2,'Noel Storm','2011-05-17','MALE',8,'organizations/2/athletes/121/nynkaqo129agqfkuzrx4tqcm.jpeg',12,0,'2022-01-16');
INSERT INTO `Athlete` VALUES (122,2,'Joshua Flege','2004-01-27','MALE',11,NULL,19,0,NULL);
INSERT INTO `Athlete` VALUES (123,2,'Sandra Linnemann','1980-10-19','FEMALE',12,NULL,20,0,NULL);
INSERT INTO `Athlete` VALUES (124,2,'Yvonne Hopp',NULL,'FEMALE',12,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (125,2,'Christiane Schinor','1981-03-07','FEMALE',12,NULL,18,0,NULL);
INSERT INTO `Athlete` VALUES (126,2,'Jonas Kleine','2016-06-14','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (127,2,'Emma Krey','2015-09-12','FEMALE',4,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (128,2,'Lisa Dierks','2015-09-11','FEMALE',4,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (129,2,'Hanna Meyersieck','2015-06-04','FEMALE',1,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (130,2,'Victoria Kauling','2014-04-14','FEMALE',6,'organizations/2/athletes/130/n2jj4x8s09b5sqcx9ka02hcz.jpeg',54,0,'2014-11-20');
INSERT INTO `Athlete` VALUES (131,2,'Mats Schürmann','2013-12-20','MALE',7,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (132,2,'Till Pothoff','2014-07-23','MALE',7,NULL,24,0,NULL);
INSERT INTO `Athlete` VALUES (133,2,'Joachim Möllers','2013-01-15','MALE',7,NULL,25,0,NULL);
INSERT INTO `Athlete` VALUES (134,2,'Luisa Engbers','2013-07-02','FEMALE',7,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (135,2,'Mia Nefelmann','2014-01-16','FEMALE',7,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (136,2,'Jannik Farwick','2013-09-20','MALE',7,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (137,2,'Max Strukamp','2014-01-17','MALE',7,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (138,2,'Pauline Spenrath','2015-02-26','FEMALE',1,'organizations/2/athletes/138/plu7155n1ky1scsso99tga20.jpeg',49,0,'2023-11-02');
INSERT INTO `Athlete` VALUES (139,2,'Lina Bronschulte Wessling','2014-03-21','FEMALE',7,NULL,27,0,NULL);
INSERT INTO `Athlete` VALUES (140,2,'Julius Diekmann','2014-12-03','MALE',7,NULL,28,0,NULL);
INSERT INTO `Athlete` VALUES (141,2,'Darian Derchor','2012-07-03','MALE',NULL,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (142,2,'Ben Schulze Bilk','2014-09-13','MALE',6,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (143,2,'Julius Biefang','2011-12-25','MALE',8,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (144,2,'Lorenz Reineke','2012-07-24','MALE',13,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (145,2,'Simon Schulze-Bilk','2011-06-16','MALE',13,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (146,2,'Lars Krey','2013-05-06','MALE',13,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (147,2,'Max Schlattmann','2012-06-21','MALE',13,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (148,2,'Jüren Wessling','2012-07-31','MALE',13,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (149,2,'Louis Rengers','2013-06-17','MALE',13,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (150,2,'Emma Köpper','2012-08-24','FEMALE',13,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (151,2,'Liam Liebold','2012-06-22','MALE',13,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (152,2,'Lian Scharff','2016-04-02','MALE',5,NULL,29,0,NULL);
INSERT INTO `Athlete` VALUES (153,2,'Nele Perrefort','2016-02-11','FEMALE',5,'organizations/2/athletes/153/yxlq08rup70xztwg5nreml06.jpeg',34,0,'2024-02-15');
INSERT INTO `Athlete` VALUES (154,2,'Till Segger','2016-04-07','MALE',5,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (155,2,'Hannah Perrefort','2014-01-18','FEMALE',7,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (156,2,'Tahle Wesssling','2016-07-09','FEMALE',2,NULL,31,0,NULL);
INSERT INTO `Athlete` VALUES (157,2,'Luisa Plake',NULL,'FEMALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (158,2,'David Schlee','2017-11-23','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (159,2,'Hedi Kuhnt','2016-12-14','FEMALE',2,NULL,30,0,NULL);
INSERT INTO `Athlete` VALUES (160,2,'Nele Jürgens','2016-10-27','FEMALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (161,2,'Ben Brünen','2016-01-25','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (162,2,'Titus Spenrath','2013-07-29','MALE',NULL,NULL,NULL,1,NULL);
INSERT INTO `Athlete` VALUES (163,2,'Julius Stummbrok','2017-11-06','MALE',2,NULL,NULL,0,NULL);
INSERT INTO `Athlete` VALUES (164,2,'Julian Austrup','2011-08-11','MALE',NULL,'organizations/2/athletes/164/dc29c83ijjt73g8dip8b8wau.jpeg',58,0,'2024-01-01');
INSERT INTO `Athlete` VALUES (165,2,'Max Koch','1999-07-14','MALE',NULL,'organizations/2/athletes/165/lals15sihbi474ljbelr4w6v.jpeg',38,0,'2005-06-01');
INSERT INTO `Athlete` VALUES (166,2,'Thilo Lütkehaus','2004-01-10','MALE',NULL,'organizations/2/athletes/166/u5wqjm31aczbp77w653ekwx9.jpeg',45,0,'2009-12-16');
INSERT INTO `Athlete` VALUES (167,2,'Jens Fröhlich','1992-09-14','MALE',NULL,'organizations/2/athletes/167/x6a5fuvp2kfracccn5f3tg49.jpeg',47,0,'2003-01-16');
INSERT INTO `Athlete` VALUES (168,2,'René Kerkering','1998-08-28','MALE',NULL,'organizations/2/athletes/168/g4vgxa62yk0ltfuw2wfr6gin.jpeg',59,0,'2005-01-19');
/*!40000 ALTER TABLE `Athlete` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `AthleteCompetitionSquad`
--

DROP TABLE IF EXISTS `AthleteCompetitionSquad`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `AthleteCompetitionSquad` (
  `id` int NOT NULL AUTO_INCREMENT,
  `athleteId` int NOT NULL,
  `competitionSquadId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `AthleteCompetitionSquad_athleteId_idx` (`athleteId`),
  KEY `AthleteCompetitionSquad_competitionSquadId_idx` (`competitionSquadId`)
) ENGINE=InnoDB AUTO_INCREMENT=704 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `AthleteCompetitionSquad`
--

LOCK TABLES `AthleteCompetitionSquad` WRITE;
/*!40000 ALTER TABLE `AthleteCompetitionSquad` DISABLE KEYS */;
INSERT INTO `AthleteCompetitionSquad` VALUES (659,113,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (660,1,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (661,14,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (662,63,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (663,7,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (664,153,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (665,103,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (666,165,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (667,41,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (668,109,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (669,44,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (670,43,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (671,166,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (672,46,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (673,98,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (674,9,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (675,2,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (676,138,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (677,104,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (678,5,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (679,83,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (680,40,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (681,130,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (682,93,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (683,42,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (684,65,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (685,167,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (686,99,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (687,101,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (688,75,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (689,164,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (690,58,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (691,102,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (692,94,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (693,6,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (694,90,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (695,4,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (696,168,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (697,121,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (698,48,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (699,45,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (700,8,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (701,77,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (702,39,4);
INSERT INTO `AthleteCompetitionSquad` VALUES (703,55,4);
/*!40000 ALTER TABLE `AthleteCompetitionSquad` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `AthleteContact`
--

DROP TABLE IF EXISTS `AthleteContact`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `AthleteContact` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `athleteId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `AthleteContact_athleteId_idx` (`athleteId`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `AthleteContact`
--

LOCK TABLES `AthleteContact` WRITE;
/*!40000 ALTER TABLE `AthleteContact` DISABLE KEYS */;
INSERT INTO `AthleteContact` VALUES (1,'Felix Gehring',1);
INSERT INTO `AthleteContact` VALUES (2,'Katharina Gehring',1);
/*!40000 ALTER TABLE `AthleteContact` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `AthleteDocumentUpload`
--

DROP TABLE IF EXISTS `AthleteDocumentUpload`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `AthleteDocumentUpload` (
  `id` int NOT NULL AUTO_INCREMENT,
  `organizationId` int NOT NULL,
  `type` enum('HEALTH_STATUS_SELF_CERTIFICATION') COLLATE utf8mb4_unicode_ci NOT NULL,
  `uploaderEmail` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `athleteName` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dateOfBirth` date DEFAULT NULL,
  `s3Key` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `signatureDate` date NOT NULL,
  `athleteId` int DEFAULT NULL,
  `verified` tinyint(1) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `AthleteDocumentUpload_organizationId_idx` (`organizationId`),
  KEY `AthleteDocumentUpload_athleteId_idx` (`athleteId`)
) ENGINE=InnoDB AUTO_INCREMENT=62 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `AthleteDocumentUpload`
--

LOCK TABLES `AthleteDocumentUpload` WRITE;
/*!40000 ALTER TABLE `AthleteDocumentUpload` DISABLE KEYS */;
INSERT INTO `AthleteDocumentUpload` VALUES (7,2,'HEALTH_STATUS_SELF_CERTIFICATION','moritz_huewe@t-online.de','Hannes Hüwe','2015-06-19','organizations/2/uploads/pjdp7pfc5qzkxrlpp9tgbcjy.jpeg','2024-02-19',14,1);
INSERT INTO `AthleteDocumentUpload` VALUES (8,2,'HEALTH_STATUS_SELF_CERTIFICATION','christiane.schinor@gmail.com','Lukas Schinor ','2016-04-12','organizations/2/uploads/oaasiv7wf226zuhs1e9vzuqc.jpeg','2024-02-19',63,1);
INSERT INTO `AthleteDocumentUpload` VALUES (9,2,'HEALTH_STATUS_SELF_CERTIFICATION','nadinep78@gmail.com','Nele Perrefort','2016-02-11','organizations/2/uploads/stwb7rzgrlo1ca0h1kx8j7oq.pdf','2024-02-19',153,1);
INSERT INTO `AthleteDocumentUpload` VALUES (10,2,'HEALTH_STATUS_SELF_CERTIFICATION','Carolin.Vornholt@gmx.de','Lilli Aurora Vornholt ','2015-10-13','organizations/2/uploads/dra6aq13aputgxpg5r2da0b9.jpeg','2024-02-19',7,1);
INSERT INTO `AthleteDocumentUpload` VALUES (11,2,'HEALTH_STATUS_SELF_CERTIFICATION','Heikeaustrup@gmail.com','Julian Austrup','2011-08-11','organizations/2/uploads/gk0hhxjg22u0q0ljbo5t9imj.pdf','2024-02-19',164,1);
INSERT INTO `AthleteDocumentUpload` VALUES (12,2,'HEALTH_STATUS_SELF_CERTIFICATION','Linnemann-stefanie@web.de','Julian Linnemann ','2011-01-03','organizations/2/uploads/sc3tv92skz3up2avgmruonnk.jpeg','2024-02-19',103,1);
INSERT INTO `AthleteDocumentUpload` VALUES (13,2,'HEALTH_STATUS_SELF_CERTIFICATION','max-nk@web.de','Max Koch','1999-07-14','organizations/2/uploads/aaknazlm2jq0gpoai65zicaj.pdf','2024-02-19',165,1);
INSERT INTO `AthleteDocumentUpload` VALUES (14,2,'HEALTH_STATUS_SELF_CERTIFICATION','andreastappe@gmx.de','Phil Tappe','2013-05-02','organizations/2/uploads/pzfc5jw4ytzni5zd2el8us7r.pdf','2024-02-19',41,1);
INSERT INTO `AthleteDocumentUpload` VALUES (17,2,'HEALTH_STATUS_SELF_CERTIFICATION','Eileen@lauen.de','Maximilian Lauen','2015-12-10','organizations/2/uploads/s8n1hglqxlbcok5u33nlnvff.jpeg','2024-02-19',109,1);
INSERT INTO `AthleteDocumentUpload` VALUES (19,2,'HEALTH_STATUS_SELF_CERTIFICATION','Pikat@t-online.de','Philipp Rehr','2011-09-06','organizations/2/uploads/w7n6r5l9retmhm7c0jzyg29r.pdf','2024-02-19',104,1);
INSERT INTO `AthleteDocumentUpload` VALUES (20,2,'HEALTH_STATUS_SELF_CERTIFICATION','t.luetkehaus@gmail.com','Thilo Lütkehaus ','2004-01-10','organizations/2/uploads/dzdq0v6vlrynqqaapip8c9kl.jpeg','2024-02-19',166,1);
INSERT INTO `AthleteDocumentUpload` VALUES (21,2,'HEALTH_STATUS_SELF_CERTIFICATION','mario@modrezewski.de','Mia Fellenberg','2013-12-14','organizations/2/uploads/qtlkjj66ddst7wmip51o6wkv.pdf','2024-02-19',46,1);
INSERT INTO `AthleteDocumentUpload` VALUES (22,2,'HEALTH_STATUS_SELF_CERTIFICATION','christiane.schinor@gmail.com','Jannis Schinor ','2012-02-04','organizations/2/uploads/qc8rkqha7fxo2g1xi93fnlod.jpeg','2024-02-19',98,1);
INSERT INTO `AthleteDocumentUpload` VALUES (24,2,'HEALTH_STATUS_SELF_CERTIFICATION','am-offlumer-see@web.de','Mara Essing ','2013-12-23','organizations/2/uploads/yxws0ukrl4jn67whxvmwy6j2.pdf','2024-02-19',43,1);
INSERT INTO `AthleteDocumentUpload` VALUES (25,2,'HEALTH_STATUS_SELF_CERTIFICATION','am-offlumer-see@web.de','Milla Essing ','2013-12-23','organizations/2/uploads/s8m7d60dlspg786wk96gnzf2.pdf','2024-02-19',44,1);
INSERT INTO `AthleteDocumentUpload` VALUES (26,2,'HEALTH_STATUS_SELF_CERTIFICATION','daniela.oelerich@gmx.de','Anna Oelerich','2015-07-07','organizations/2/uploads/kw1l1vj75jfixj23mo4vfj9p.pdf','2024-02-19',8,1);
INSERT INTO `AthleteDocumentUpload` VALUES (33,2,'HEALTH_STATUS_SELF_CERTIFICATION','jens@die6froehlichen.de','Jens Fröhlich','1992-09-14','organizations/2/uploads/ljfmtcwgggw72lzcwdigdlth.pdf','2024-02-20',167,1);
INSERT INTO `AthleteDocumentUpload` VALUES (34,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Vince Schlätker','2013-02-07','organizations/2/uploads/xafg5kq2jlc302cmx5loyxvu.jpeg','2024-02-18',42,1);
INSERT INTO `AthleteDocumentUpload` VALUES (35,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Ida Gehring ','2015-05-05','organizations/2/uploads/xn9ezmfwtiise29euj5yv75a.pdf','2024-02-20',1,1);
INSERT INTO `AthleteDocumentUpload` VALUES (36,2,'HEALTH_STATUS_SELF_CERTIFICATION','H.dinkhoff@wen.de','Pia Dinkhoff','2015-09-20','organizations/2/uploads/iu4foljhjjdvtkls0zhat6u5.jpeg','2024-02-20',5,1);
INSERT INTO `AthleteDocumentUpload` VALUES (37,2,'HEALTH_STATUS_SELF_CERTIFICATION','a.essing@gmail.com','Joop Essing','2016-07-03','organizations/2/uploads/ulpd0o9yzybbh0najg4yzggl.jpeg','2024-02-18',75,1);
INSERT INTO `AthleteDocumentUpload` VALUES (38,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Pauline Spenrath','2015-02-26','organizations/2/uploads/zcqgt0a7caf0vkfsuxcqv72n.pdf','2024-02-09',138,1);
INSERT INTO `AthleteDocumentUpload` VALUES (39,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Lene Schulte-Sutrum','2010-09-02','organizations/2/uploads/kaw32qnqd86grf5sozbvwjoh.jpeg','2024-02-19',58,1);
INSERT INTO `AthleteDocumentUpload` VALUES (40,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Ole Schulte-Sutrum','2014-06-15','organizations/2/uploads/tpjeai5v9ojzfyj3e7zhb495.jpeg','2024-02-19',9,1);
INSERT INTO `AthleteDocumentUpload` VALUES (41,2,'HEALTH_STATUS_SELF_CERTIFICATION','Mgbmobil@gmail.com','Noel Peter Storm ','2011-05-17','organizations/2/uploads/li9m9bvgwgu7muq0nndsrexa.jpeg','2024-02-21',121,1);
INSERT INTO `AthleteDocumentUpload` VALUES (42,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Annika Johannigmann','2014-03-20','organizations/2/uploads/qqvlnfz6zaph6cq86xmy8v1v.pdf','2024-02-20',45,1);
INSERT INTO `AthleteDocumentUpload` VALUES (43,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Paula-Lisa Otte','2015-04-16','organizations/2/uploads/e57c2fh2adjsqx8zbw9x98kl.jpeg','2023-02-17',2,1);
INSERT INTO `AthleteDocumentUpload` VALUES (44,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Victoria Kauling','2014-04-14','organizations/2/uploads/l2q0x3h1clg9iwoy9ufx28oa.jpeg','2023-02-15',130,1);
INSERT INTO `AthleteDocumentUpload` VALUES (45,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Lotta Linnemann','2011-04-05','organizations/2/uploads/lkl5w4tmntdfmocad4k2muvc.jpeg','2023-02-28',102,1);
INSERT INTO `AthleteDocumentUpload` VALUES (46,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Bennet Kempers','2009-07-21','organizations/2/uploads/m485bqago8k7iud8k8jrftjb.jpeg','2022-03-24',48,1);
INSERT INTO `AthleteDocumentUpload` VALUES (47,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Annemarie Klöckner','2014-08-05','organizations/2/uploads/bzqt8mvnay2q168i4rsnckmo.jpeg','2023-02-22',113,1);
INSERT INTO `AthleteDocumentUpload` VALUES (48,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Luis Evelt','2014-08-19','organizations/2/uploads/vuwr5bnux1krancenfasmi2u.jpeg','2023-02-21',94,1);
INSERT INTO `AthleteDocumentUpload` VALUES (49,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Maira Linnemann','2015-05-16','organizations/2/uploads/tsx7nwgb6k3t15igk5ang59p.jpeg','2023-02-19',6,1);
INSERT INTO `AthleteDocumentUpload` VALUES (50,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Maire Hoffmann','2015-10-02','organizations/2/uploads/nx0tmgfh82myz4ddrhulrdwl.jpeg','2023-02-17',4,1);
INSERT INTO `AthleteDocumentUpload` VALUES (51,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Malte Lansmann','2014-05-10','organizations/2/uploads/kwewki5awbsfcum2gol3ukkq.jpeg','2023-02-16',90,1);
INSERT INTO `AthleteDocumentUpload` VALUES (52,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Jonas Homann','2012-01-19','organizations/2/uploads/x408c7m6eg48ibvjak7hbvs9.jpeg','2023-05-11',101,1);
INSERT INTO `AthleteDocumentUpload` VALUES (53,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Toni Linnemann','2014-09-09','organizations/2/uploads/wf9wd213vbvy41clcglw4hf2.jpeg','2023-02-16',93,1);
INSERT INTO `AthleteDocumentUpload` VALUES (54,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Henning Rösler','2011-12-12','organizations/2/uploads/m3ppjjxogyqfpmvozcik5kxq.jpeg','2023-02-28',99,1);
INSERT INTO `AthleteDocumentUpload` VALUES (55,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Ole Jürriens','2013-07-13','organizations/2/uploads/c19mvr7llpacvqq53xiv76g2.jpeg','2023-02-17',39,1);
INSERT INTO `AthleteDocumentUpload` VALUES (56,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Titus Spenrath','2013-07-29','organizations/2/uploads/b82cj8vg0yoo1ksw0j9pa826.jpeg','2023-02-15',40,1);
INSERT INTO `AthleteDocumentUpload` VALUES (57,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Ben Linnemann','2016-08-05','organizations/2/uploads/vmwq3zq1mmb25m8je5l9a9g3.pdf','2024-02-19',65,1);
INSERT INTO `AthleteDocumentUpload` VALUES (58,2,'HEALTH_STATUS_SELF_CERTIFICATION','Jennifer.pelster@gmail.com','Minna Kiewe','2016-03-15','organizations/2/uploads/ddrcpq9bsord1d9855e4vb2s.pdf','2024-02-23',77,1);
INSERT INTO `AthleteDocumentUpload` VALUES (60,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Jonas Homann','2012-01-19','organizations/2/uploads/zqgb0skp2tlk4vdudcqa61pa.jpeg','2024-02-24',101,1);
INSERT INTO `AthleteDocumentUpload` VALUES (61,2,'HEALTH_STATUS_SELF_CERTIFICATION','mail@felix-gehring.de','Ronja Raue','2015-09-04','organizations/2/uploads/asmr5opd5ki8vpqt4ktxsjsg.pdf','2024-02-26',83,1);
/*!40000 ALTER TABLE `AthleteDocumentUpload` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Attendance`
--

DROP TABLE IF EXISTS `Attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Attendance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `athleteId` int NOT NULL,
  `trainingSessionId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Attendance_athleteId_idx` (`athleteId`),
  KEY `Attendance_trainingSessionId_idx` (`trainingSessionId`)
) ENGINE=InnoDB AUTO_INCREMENT=945 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Attendance`
--

LOCK TABLES `Attendance` WRITE;
/*!40000 ALTER TABLE `Attendance` DISABLE KEYS */;
INSERT INTO `Attendance` VALUES (13,45,10);
INSERT INTO `Attendance` VALUES (14,43,10);
INSERT INTO `Attendance` VALUES (15,46,10);
INSERT INTO `Attendance` VALUES (16,44,10);
INSERT INTO `Attendance` VALUES (17,39,10);
INSERT INTO `Attendance` VALUES (18,41,10);
INSERT INTO `Attendance` VALUES (19,40,10);
INSERT INTO `Attendance` VALUES (20,42,10);
INSERT INTO `Attendance` VALUES (21,8,11);
INSERT INTO `Attendance` VALUES (22,1,11);
INSERT INTO `Attendance` VALUES (23,3,11);
INSERT INTO `Attendance` VALUES (24,7,11);
INSERT INTO `Attendance` VALUES (25,6,11);
INSERT INTO `Attendance` VALUES (26,4,11);
INSERT INTO `Attendance` VALUES (27,2,11);
INSERT INTO `Attendance` VALUES (28,5,11);
INSERT INTO `Attendance` VALUES (29,48,13);
INSERT INTO `Attendance` VALUES (30,49,13);
INSERT INTO `Attendance` VALUES (31,52,13);
INSERT INTO `Attendance` VALUES (32,50,13);
INSERT INTO `Attendance` VALUES (33,47,13);
INSERT INTO `Attendance` VALUES (34,51,13);
INSERT INTO `Attendance` VALUES (35,54,14);
INSERT INTO `Attendance` VALUES (36,53,14);
INSERT INTO `Attendance` VALUES (37,62,15);
INSERT INTO `Attendance` VALUES (38,56,15);
INSERT INTO `Attendance` VALUES (39,61,15);
INSERT INTO `Attendance` VALUES (40,58,15);
INSERT INTO `Attendance` VALUES (41,55,15);
INSERT INTO `Attendance` VALUES (42,60,15);
INSERT INTO `Attendance` VALUES (43,59,15);
INSERT INTO `Attendance` VALUES (44,57,15);
INSERT INTO `Attendance` VALUES (45,23,16);
INSERT INTO `Attendance` VALUES (46,34,16);
INSERT INTO `Attendance` VALUES (47,22,16);
INSERT INTO `Attendance` VALUES (48,21,16);
INSERT INTO `Attendance` VALUES (49,29,16);
INSERT INTO `Attendance` VALUES (50,27,16);
INSERT INTO `Attendance` VALUES (51,33,16);
INSERT INTO `Attendance` VALUES (52,15,16);
INSERT INTO `Attendance` VALUES (53,37,16);
INSERT INTO `Attendance` VALUES (54,35,16);
INSERT INTO `Attendance` VALUES (55,28,16);
INSERT INTO `Attendance` VALUES (56,19,16);
INSERT INTO `Attendance` VALUES (57,18,16);
INSERT INTO `Attendance` VALUES (58,24,16);
INSERT INTO `Attendance` VALUES (59,32,16);
INSERT INTO `Attendance` VALUES (60,34,17);
INSERT INTO `Attendance` VALUES (61,19,17);
INSERT INTO `Attendance` VALUES (62,33,17);
INSERT INTO `Attendance` VALUES (63,21,17);
INSERT INTO `Attendance` VALUES (64,28,17);
INSERT INTO `Attendance` VALUES (65,22,17);
INSERT INTO `Attendance` VALUES (66,35,17);
INSERT INTO `Attendance` VALUES (67,24,17);
INSERT INTO `Attendance` VALUES (68,37,17);
INSERT INTO `Attendance` VALUES (69,25,17);
INSERT INTO `Attendance` VALUES (70,29,17);
INSERT INTO `Attendance` VALUES (71,31,17);
INSERT INTO `Attendance` VALUES (72,27,17);
INSERT INTO `Attendance` VALUES (73,23,17);
INSERT INTO `Attendance` VALUES (74,18,17);
INSERT INTO `Attendance` VALUES (75,69,20);
INSERT INTO `Attendance` VALUES (76,65,20);
INSERT INTO `Attendance` VALUES (77,64,20);
INSERT INTO `Attendance` VALUES (78,70,20);
INSERT INTO `Attendance` VALUES (79,74,20);
INSERT INTO `Attendance` VALUES (80,71,20);
INSERT INTO `Attendance` VALUES (81,75,20);
INSERT INTO `Attendance` VALUES (82,63,20);
INSERT INTO `Attendance` VALUES (83,66,20);
INSERT INTO `Attendance` VALUES (84,72,20);
INSERT INTO `Attendance` VALUES (85,79,20);
INSERT INTO `Attendance` VALUES (86,68,20);
INSERT INTO `Attendance` VALUES (87,77,20);
INSERT INTO `Attendance` VALUES (88,67,20);
INSERT INTO `Attendance` VALUES (89,96,23);
INSERT INTO `Attendance` VALUES (90,91,23);
INSERT INTO `Attendance` VALUES (91,95,23);
INSERT INTO `Attendance` VALUES (92,97,23);
INSERT INTO `Attendance` VALUES (93,94,23);
INSERT INTO `Attendance` VALUES (94,90,23);
INSERT INTO `Attendance` VALUES (95,92,23);
INSERT INTO `Attendance` VALUES (96,93,23);
INSERT INTO `Attendance` VALUES (97,9,23);
INSERT INTO `Attendance` VALUES (98,1,24);
INSERT INTO `Attendance` VALUES (99,2,24);
INSERT INTO `Attendance` VALUES (100,4,24);
INSERT INTO `Attendance` VALUES (101,6,24);
INSERT INTO `Attendance` VALUES (102,7,24);
INSERT INTO `Attendance` VALUES (103,3,24);
INSERT INTO `Attendance` VALUES (104,84,21);
INSERT INTO `Attendance` VALUES (105,82,21);
INSERT INTO `Attendance` VALUES (106,86,21);
INSERT INTO `Attendance` VALUES (107,81,21);
INSERT INTO `Attendance` VALUES (108,80,21);
INSERT INTO `Attendance` VALUES (109,85,21);
INSERT INTO `Attendance` VALUES (110,83,21);
INSERT INTO `Attendance` VALUES (111,87,21);
INSERT INTO `Attendance` VALUES (112,99,25);
INSERT INTO `Attendance` VALUES (113,100,25);
INSERT INTO `Attendance` VALUES (114,98,25);
INSERT INTO `Attendance` VALUES (115,101,25);
INSERT INTO `Attendance` VALUES (116,102,25);
INSERT INTO `Attendance` VALUES (117,103,25);
INSERT INTO `Attendance` VALUES (118,104,25);
INSERT INTO `Attendance` VALUES (119,34,26);
INSERT INTO `Attendance` VALUES (120,21,26);
INSERT INTO `Attendance` VALUES (121,28,26);
INSERT INTO `Attendance` VALUES (122,35,26);
INSERT INTO `Attendance` VALUES (123,27,26);
INSERT INTO `Attendance` VALUES (124,25,26);
INSERT INTO `Attendance` VALUES (125,23,26);
INSERT INTO `Attendance` VALUES (126,19,26);
INSERT INTO `Attendance` VALUES (127,18,26);
INSERT INTO `Attendance` VALUES (128,65,27);
INSERT INTO `Attendance` VALUES (129,69,27);
INSERT INTO `Attendance` VALUES (130,70,27);
INSERT INTO `Attendance` VALUES (131,63,27);
INSERT INTO `Attendance` VALUES (132,67,27);
INSERT INTO `Attendance` VALUES (133,73,27);
INSERT INTO `Attendance` VALUES (134,66,27);
INSERT INTO `Attendance` VALUES (135,75,27);
INSERT INTO `Attendance` VALUES (136,77,27);
INSERT INTO `Attendance` VALUES (137,79,27);
INSERT INTO `Attendance` VALUES (138,107,27);
INSERT INTO `Attendance` VALUES (139,74,27);
INSERT INTO `Attendance` VALUES (140,105,27);
INSERT INTO `Attendance` VALUES (141,85,28);
INSERT INTO `Attendance` VALUES (142,86,28);
INSERT INTO `Attendance` VALUES (143,87,28);
INSERT INTO `Attendance` VALUES (144,84,28);
INSERT INTO `Attendance` VALUES (145,81,28);
INSERT INTO `Attendance` VALUES (146,14,28);
INSERT INTO `Attendance` VALUES (147,83,28);
INSERT INTO `Attendance` VALUES (148,82,28);
INSERT INTO `Attendance` VALUES (149,108,28);
INSERT INTO `Attendance` VALUES (150,110,28);
INSERT INTO `Attendance` VALUES (151,109,28);
INSERT INTO `Attendance` VALUES (152,80,28);
INSERT INTO `Attendance` VALUES (153,111,28);
INSERT INTO `Attendance` VALUES (154,8,30);
INSERT INTO `Attendance` VALUES (155,1,30);
INSERT INTO `Attendance` VALUES (156,7,30);
INSERT INTO `Attendance` VALUES (157,6,30);
INSERT INTO `Attendance` VALUES (158,4,30);
INSERT INTO `Attendance` VALUES (159,2,30);
INSERT INTO `Attendance` VALUES (160,5,30);
INSERT INTO `Attendance` VALUES (161,9,31);
INSERT INTO `Attendance` VALUES (162,113,31);
INSERT INTO `Attendance` VALUES (163,114,31);
INSERT INTO `Attendance` VALUES (164,96,31);
INSERT INTO `Attendance` VALUES (165,92,31);
INSERT INTO `Attendance` VALUES (166,91,31);
INSERT INTO `Attendance` VALUES (167,115,31);
INSERT INTO `Attendance` VALUES (168,94,31);
INSERT INTO `Attendance` VALUES (169,90,31);
INSERT INTO `Attendance` VALUES (170,116,31);
INSERT INTO `Attendance` VALUES (171,89,29);
INSERT INTO `Attendance` VALUES (172,112,29);
INSERT INTO `Attendance` VALUES (173,88,29);
INSERT INTO `Attendance` VALUES (174,118,29);
INSERT INTO `Attendance` VALUES (175,99,32);
INSERT INTO `Attendance` VALUES (176,98,32);
INSERT INTO `Attendance` VALUES (177,101,32);
INSERT INTO `Attendance` VALUES (178,103,32);
INSERT INTO `Attendance` VALUES (179,102,32);
INSERT INTO `Attendance` VALUES (180,120,32);
INSERT INTO `Attendance` VALUES (181,121,32);
INSERT INTO `Attendance` VALUES (182,100,32);
INSERT INTO `Attendance` VALUES (183,104,32);
INSERT INTO `Attendance` VALUES (184,45,33);
INSERT INTO `Attendance` VALUES (185,43,33);
INSERT INTO `Attendance` VALUES (186,46,33);
INSERT INTO `Attendance` VALUES (187,44,33);
INSERT INTO `Attendance` VALUES (188,39,33);
INSERT INTO `Attendance` VALUES (189,41,33);
INSERT INTO `Attendance` VALUES (190,40,33);
INSERT INTO `Attendance` VALUES (191,42,33);
INSERT INTO `Attendance` VALUES (192,57,35);
INSERT INTO `Attendance` VALUES (193,58,35);
INSERT INTO `Attendance` VALUES (194,56,35);
INSERT INTO `Attendance` VALUES (195,122,35);
INSERT INTO `Attendance` VALUES (196,59,35);
INSERT INTO `Attendance` VALUES (197,53,36);
INSERT INTO `Attendance` VALUES (198,123,36);
INSERT INTO `Attendance` VALUES (199,54,36);
INSERT INTO `Attendance` VALUES (200,124,36);
INSERT INTO `Attendance` VALUES (201,48,34);
INSERT INTO `Attendance` VALUES (202,47,34);
INSERT INTO `Attendance` VALUES (203,52,34);
INSERT INTO `Attendance` VALUES (204,51,34);
INSERT INTO `Attendance` VALUES (205,98,34);
INSERT INTO `Attendance` VALUES (206,125,36);
INSERT INTO `Attendance` VALUES (207,65,37);
INSERT INTO `Attendance` VALUES (208,107,37);
INSERT INTO `Attendance` VALUES (209,105,37);
INSERT INTO `Attendance` VALUES (210,64,37);
INSERT INTO `Attendance` VALUES (211,74,37);
INSERT INTO `Attendance` VALUES (212,75,37);
INSERT INTO `Attendance` VALUES (213,63,37);
INSERT INTO `Attendance` VALUES (214,68,37);
INSERT INTO `Attendance` VALUES (215,77,37);
INSERT INTO `Attendance` VALUES (216,67,37);
INSERT INTO `Attendance` VALUES (217,70,37);
INSERT INTO `Attendance` VALUES (218,69,37);
INSERT INTO `Attendance` VALUES (219,72,37);
INSERT INTO `Attendance` VALUES (220,34,38);
INSERT INTO `Attendance` VALUES (221,22,38);
INSERT INTO `Attendance` VALUES (222,19,38);
INSERT INTO `Attendance` VALUES (223,18,38);
INSERT INTO `Attendance` VALUES (224,26,38);
INSERT INTO `Attendance` VALUES (225,33,38);
INSERT INTO `Attendance` VALUES (226,35,38);
INSERT INTO `Attendance` VALUES (227,25,38);
INSERT INTO `Attendance` VALUES (228,27,38);
INSERT INTO `Attendance` VALUES (229,37,38);
INSERT INTO `Attendance` VALUES (230,84,39);
INSERT INTO `Attendance` VALUES (231,87,39);
INSERT INTO `Attendance` VALUES (232,83,39);
INSERT INTO `Attendance` VALUES (233,85,39);
INSERT INTO `Attendance` VALUES (234,111,39);
INSERT INTO `Attendance` VALUES (235,108,39);
INSERT INTO `Attendance` VALUES (236,109,39);
INSERT INTO `Attendance` VALUES (237,110,39);
INSERT INTO `Attendance` VALUES (238,86,39);
INSERT INTO `Attendance` VALUES (239,13,39);
INSERT INTO `Attendance` VALUES (240,14,39);
INSERT INTO `Attendance` VALUES (241,23,40);
INSERT INTO `Attendance` VALUES (242,19,40);
INSERT INTO `Attendance` VALUES (243,67,40);
INSERT INTO `Attendance` VALUES (244,27,40);
INSERT INTO `Attendance` VALUES (245,31,40);
INSERT INTO `Attendance` VALUES (246,28,40);
INSERT INTO `Attendance` VALUES (247,35,40);
INSERT INTO `Attendance` VALUES (248,37,40);
INSERT INTO `Attendance` VALUES (249,24,40);
INSERT INTO `Attendance` VALUES (250,26,40);
INSERT INTO `Attendance` VALUES (251,22,40);
INSERT INTO `Attendance` VALUES (252,21,40);
INSERT INTO `Attendance` VALUES (253,17,40);
INSERT INTO `Attendance` VALUES (254,18,40);
INSERT INTO `Attendance` VALUES (255,80,40);
INSERT INTO `Attendance` VALUES (256,126,40);
INSERT INTO `Attendance` VALUES (257,108,41);
INSERT INTO `Attendance` VALUES (258,87,41);
INSERT INTO `Attendance` VALUES (259,110,41);
INSERT INTO `Attendance` VALUES (260,84,41);
INSERT INTO `Attendance` VALUES (261,13,41);
INSERT INTO `Attendance` VALUES (262,82,41);
INSERT INTO `Attendance` VALUES (263,86,41);
INSERT INTO `Attendance` VALUES (264,111,41);
INSERT INTO `Attendance` VALUES (265,14,41);
INSERT INTO `Attendance` VALUES (266,127,41);
INSERT INTO `Attendance` VALUES (267,69,42);
INSERT INTO `Attendance` VALUES (268,105,42);
INSERT INTO `Attendance` VALUES (269,70,42);
INSERT INTO `Attendance` VALUES (270,75,42);
INSERT INTO `Attendance` VALUES (271,63,42);
INSERT INTO `Attendance` VALUES (272,77,42);
INSERT INTO `Attendance` VALUES (273,72,42);
INSERT INTO `Attendance` VALUES (274,79,42);
INSERT INTO `Attendance` VALUES (275,74,42);
INSERT INTO `Attendance` VALUES (276,73,42);
INSERT INTO `Attendance` VALUES (277,1,44);
INSERT INTO `Attendance` VALUES (278,3,44);
INSERT INTO `Attendance` VALUES (279,6,44);
INSERT INTO `Attendance` VALUES (280,8,44);
INSERT INTO `Attendance` VALUES (281,7,44);
INSERT INTO `Attendance` VALUES (282,2,44);
INSERT INTO `Attendance` VALUES (283,4,44);
INSERT INTO `Attendance` VALUES (284,5,44);
INSERT INTO `Attendance` VALUES (285,129,44);
INSERT INTO `Attendance` VALUES (286,9,46);
INSERT INTO `Attendance` VALUES (287,114,46);
INSERT INTO `Attendance` VALUES (288,96,46);
INSERT INTO `Attendance` VALUES (289,92,46);
INSERT INTO `Attendance` VALUES (290,130,46);
INSERT INTO `Attendance` VALUES (291,90,46);
INSERT INTO `Attendance` VALUES (292,94,46);
INSERT INTO `Attendance` VALUES (293,115,46);
INSERT INTO `Attendance` VALUES (294,88,47);
INSERT INTO `Attendance` VALUES (295,89,47);
INSERT INTO `Attendance` VALUES (296,131,47);
INSERT INTO `Attendance` VALUES (297,133,47);
INSERT INTO `Attendance` VALUES (298,132,47);
INSERT INTO `Attendance` VALUES (299,134,47);
INSERT INTO `Attendance` VALUES (300,135,47);
INSERT INTO `Attendance` VALUES (301,136,47);
INSERT INTO `Attendance` VALUES (302,137,47);
INSERT INTO `Attendance` VALUES (303,45,48);
INSERT INTO `Attendance` VALUES (304,43,48);
INSERT INTO `Attendance` VALUES (305,46,48);
INSERT INTO `Attendance` VALUES (306,44,48);
INSERT INTO `Attendance` VALUES (307,98,50);
INSERT INTO `Attendance` VALUES (308,102,50);
INSERT INTO `Attendance` VALUES (309,104,50);
INSERT INTO `Attendance` VALUES (310,103,50);
INSERT INTO `Attendance` VALUES (311,101,50);
INSERT INTO `Attendance` VALUES (312,99,50);
INSERT INTO `Attendance` VALUES (313,121,50);
INSERT INTO `Attendance` VALUES (314,34,51);
INSERT INTO `Attendance` VALUES (315,21,51);
INSERT INTO `Attendance` VALUES (316,31,51);
INSERT INTO `Attendance` VALUES (317,80,51);
INSERT INTO `Attendance` VALUES (318,28,51);
INSERT INTO `Attendance` VALUES (319,19,51);
INSERT INTO `Attendance` VALUES (320,27,51);
INSERT INTO `Attendance` VALUES (321,67,51);
INSERT INTO `Attendance` VALUES (322,33,51);
INSERT INTO `Attendance` VALUES (323,17,51);
INSERT INTO `Attendance` VALUES (324,18,51);
INSERT INTO `Attendance` VALUES (325,26,51);
INSERT INTO `Attendance` VALUES (326,35,51);
INSERT INTO `Attendance` VALUES (327,23,51);
INSERT INTO `Attendance` VALUES (328,22,51);
INSERT INTO `Attendance` VALUES (329,37,51);
INSERT INTO `Attendance` VALUES (330,87,52);
INSERT INTO `Attendance` VALUES (331,109,52);
INSERT INTO `Attendance` VALUES (332,86,52);
INSERT INTO `Attendance` VALUES (333,84,52);
INSERT INTO `Attendance` VALUES (334,108,52);
INSERT INTO `Attendance` VALUES (335,128,52);
INSERT INTO `Attendance` VALUES (336,81,52);
INSERT INTO `Attendance` VALUES (337,83,52);
INSERT INTO `Attendance` VALUES (338,85,52);
INSERT INTO `Attendance` VALUES (339,110,52);
INSERT INTO `Attendance` VALUES (340,111,52);
INSERT INTO `Attendance` VALUES (341,82,52);
INSERT INTO `Attendance` VALUES (342,65,53);
INSERT INTO `Attendance` VALUES (343,63,53);
INSERT INTO `Attendance` VALUES (344,72,53);
INSERT INTO `Attendance` VALUES (345,75,53);
INSERT INTO `Attendance` VALUES (346,77,53);
INSERT INTO `Attendance` VALUES (347,79,53);
INSERT INTO `Attendance` VALUES (348,70,53);
INSERT INTO `Attendance` VALUES (349,69,53);
INSERT INTO `Attendance` VALUES (350,7,55);
INSERT INTO `Attendance` VALUES (351,4,55);
INSERT INTO `Attendance` VALUES (352,5,55);
INSERT INTO `Attendance` VALUES (353,13,55);
INSERT INTO `Attendance` VALUES (354,6,55);
INSERT INTO `Attendance` VALUES (355,129,55);
INSERT INTO `Attendance` VALUES (356,1,55);
INSERT INTO `Attendance` VALUES (357,3,55);
INSERT INTO `Attendance` VALUES (358,2,55);
INSERT INTO `Attendance` VALUES (359,138,55);
INSERT INTO `Attendance` VALUES (360,89,56);
INSERT INTO `Attendance` VALUES (361,131,56);
INSERT INTO `Attendance` VALUES (362,132,56);
INSERT INTO `Attendance` VALUES (363,136,56);
INSERT INTO `Attendance` VALUES (364,139,56);
INSERT INTO `Attendance` VALUES (365,140,56);
INSERT INTO `Attendance` VALUES (366,90,57);
INSERT INTO `Attendance` VALUES (367,92,57);
INSERT INTO `Attendance` VALUES (368,93,57);
INSERT INTO `Attendance` VALUES (369,130,57);
INSERT INTO `Attendance` VALUES (370,97,57);
INSERT INTO `Attendance` VALUES (371,91,57);
INSERT INTO `Attendance` VALUES (372,96,57);
INSERT INTO `Attendance` VALUES (373,142,57);
INSERT INTO `Attendance` VALUES (374,9,57);
INSERT INTO `Attendance` VALUES (375,141,57);
INSERT INTO `Attendance` VALUES (376,99,58);
INSERT INTO `Attendance` VALUES (377,98,58);
INSERT INTO `Attendance` VALUES (378,103,58);
INSERT INTO `Attendance` VALUES (379,102,58);
INSERT INTO `Attendance` VALUES (380,120,58);
INSERT INTO `Attendance` VALUES (381,143,58);
INSERT INTO `Attendance` VALUES (382,3,59);
INSERT INTO `Attendance` VALUES (383,5,59);
INSERT INTO `Attendance` VALUES (384,138,59);
INSERT INTO `Attendance` VALUES (385,8,59);
INSERT INTO `Attendance` VALUES (386,129,59);
INSERT INTO `Attendance` VALUES (387,1,59);
INSERT INTO `Attendance` VALUES (388,7,59);
INSERT INTO `Attendance` VALUES (389,6,59);
INSERT INTO `Attendance` VALUES (390,4,59);
INSERT INTO `Attendance` VALUES (391,2,59);
INSERT INTO `Attendance` VALUES (392,113,60);
INSERT INTO `Attendance` VALUES (393,91,60);
INSERT INTO `Attendance` VALUES (394,92,60);
INSERT INTO `Attendance` VALUES (395,93,60);
INSERT INTO `Attendance` VALUES (396,9,60);
INSERT INTO `Attendance` VALUES (397,97,60);
INSERT INTO `Attendance` VALUES (398,94,60);
INSERT INTO `Attendance` VALUES (399,90,60);
INSERT INTO `Attendance` VALUES (400,130,60);
INSERT INTO `Attendance` VALUES (401,131,61);
INSERT INTO `Attendance` VALUES (402,88,61);
INSERT INTO `Attendance` VALUES (403,132,61);
INSERT INTO `Attendance` VALUES (404,137,61);
INSERT INTO `Attendance` VALUES (405,133,61);
INSERT INTO `Attendance` VALUES (406,139,61);
INSERT INTO `Attendance` VALUES (407,140,61);
INSERT INTO `Attendance` VALUES (408,136,61);
INSERT INTO `Attendance` VALUES (409,22,62);
INSERT INTO `Attendance` VALUES (410,37,62);
INSERT INTO `Attendance` VALUES (411,33,62);
INSERT INTO `Attendance` VALUES (412,35,62);
INSERT INTO `Attendance` VALUES (413,19,62);
INSERT INTO `Attendance` VALUES (414,34,62);
INSERT INTO `Attendance` VALUES (415,27,62);
INSERT INTO `Attendance` VALUES (416,23,62);
INSERT INTO `Attendance` VALUES (417,29,62);
INSERT INTO `Attendance` VALUES (418,28,62);
INSERT INTO `Attendance` VALUES (419,67,62);
INSERT INTO `Attendance` VALUES (420,80,62);
INSERT INTO `Attendance` VALUES (421,18,62);
INSERT INTO `Attendance` VALUES (422,99,65);
INSERT INTO `Attendance` VALUES (423,98,65);
INSERT INTO `Attendance` VALUES (424,103,65);
INSERT INTO `Attendance` VALUES (425,143,65);
INSERT INTO `Attendance` VALUES (426,102,65);
INSERT INTO `Attendance` VALUES (427,121,65);
INSERT INTO `Attendance` VALUES (428,120,65);
INSERT INTO `Attendance` VALUES (429,100,65);
INSERT INTO `Attendance` VALUES (430,39,66);
INSERT INTO `Attendance` VALUES (431,40,66);
INSERT INTO `Attendance` VALUES (432,42,66);
INSERT INTO `Attendance` VALUES (433,43,66);
INSERT INTO `Attendance` VALUES (434,46,66);
INSERT INTO `Attendance` VALUES (435,44,66);
INSERT INTO `Attendance` VALUES (436,82,69);
INSERT INTO `Attendance` VALUES (437,86,69);
INSERT INTO `Attendance` VALUES (438,111,69);
INSERT INTO `Attendance` VALUES (439,83,69);
INSERT INTO `Attendance` VALUES (440,85,69);
INSERT INTO `Attendance` VALUES (441,109,69);
INSERT INTO `Attendance` VALUES (442,127,69);
INSERT INTO `Attendance` VALUES (443,81,69);
INSERT INTO `Attendance` VALUES (444,87,69);
INSERT INTO `Attendance` VALUES (445,23,78);
INSERT INTO `Attendance` VALUES (446,26,78);
INSERT INTO `Attendance` VALUES (447,29,78);
INSERT INTO `Attendance` VALUES (448,25,78);
INSERT INTO `Attendance` VALUES (449,19,78);
INSERT INTO `Attendance` VALUES (450,18,78);
INSERT INTO `Attendance` VALUES (451,67,78);
INSERT INTO `Attendance` VALUES (452,126,78);
INSERT INTO `Attendance` VALUES (453,31,78);
INSERT INTO `Attendance` VALUES (454,21,78);
INSERT INTO `Attendance` VALUES (455,17,78);
INSERT INTO `Attendance` VALUES (456,37,78);
INSERT INTO `Attendance` VALUES (457,28,78);
INSERT INTO `Attendance` VALUES (458,98,79);
INSERT INTO `Attendance` VALUES (459,100,79);
INSERT INTO `Attendance` VALUES (460,103,79);
INSERT INTO `Attendance` VALUES (461,101,79);
INSERT INTO `Attendance` VALUES (462,121,79);
INSERT INTO `Attendance` VALUES (463,1,82);
INSERT INTO `Attendance` VALUES (464,7,82);
INSERT INTO `Attendance` VALUES (465,6,82);
INSERT INTO `Attendance` VALUES (466,4,82);
INSERT INTO `Attendance` VALUES (467,2,82);
INSERT INTO `Attendance` VALUES (468,138,82);
INSERT INTO `Attendance` VALUES (469,5,82);
INSERT INTO `Attendance` VALUES (470,19,84);
INSERT INTO `Attendance` VALUES (471,23,84);
INSERT INTO `Attendance` VALUES (472,68,84);
INSERT INTO `Attendance` VALUES (473,22,84);
INSERT INTO `Attendance` VALUES (474,37,84);
INSERT INTO `Attendance` VALUES (475,35,84);
INSERT INTO `Attendance` VALUES (476,25,84);
INSERT INTO `Attendance` VALUES (477,84,85);
INSERT INTO `Attendance` VALUES (478,87,85);
INSERT INTO `Attendance` VALUES (479,108,85);
INSERT INTO `Attendance` VALUES (480,128,85);
INSERT INTO `Attendance` VALUES (481,86,85);
INSERT INTO `Attendance` VALUES (482,82,85);
INSERT INTO `Attendance` VALUES (483,109,85);
INSERT INTO `Attendance` VALUES (484,85,85);
INSERT INTO `Attendance` VALUES (485,105,86);
INSERT INTO `Attendance` VALUES (486,72,86);
INSERT INTO `Attendance` VALUES (487,69,86);
INSERT INTO `Attendance` VALUES (488,70,86);
INSERT INTO `Attendance` VALUES (489,71,86);
INSERT INTO `Attendance` VALUES (490,75,86);
INSERT INTO `Attendance` VALUES (491,63,86);
INSERT INTO `Attendance` VALUES (492,73,86);
INSERT INTO `Attendance` VALUES (493,152,86);
INSERT INTO `Attendance` VALUES (494,65,86);
INSERT INTO `Attendance` VALUES (495,74,86);
INSERT INTO `Attendance` VALUES (496,153,86);
INSERT INTO `Attendance` VALUES (497,116,88);
INSERT INTO `Attendance` VALUES (498,93,88);
INSERT INTO `Attendance` VALUES (499,90,88);
INSERT INTO `Attendance` VALUES (500,130,88);
INSERT INTO `Attendance` VALUES (501,115,88);
INSERT INTO `Attendance` VALUES (502,97,88);
INSERT INTO `Attendance` VALUES (503,94,88);
INSERT INTO `Attendance` VALUES (504,96,88);
INSERT INTO `Attendance` VALUES (505,9,88);
INSERT INTO `Attendance` VALUES (506,129,83);
INSERT INTO `Attendance` VALUES (507,1,83);
INSERT INTO `Attendance` VALUES (508,3,83);
INSERT INTO `Attendance` VALUES (509,7,83);
INSERT INTO `Attendance` VALUES (510,6,83);
INSERT INTO `Attendance` VALUES (511,4,83);
INSERT INTO `Attendance` VALUES (512,2,83);
INSERT INTO `Attendance` VALUES (513,138,83);
INSERT INTO `Attendance` VALUES (514,5,83);
INSERT INTO `Attendance` VALUES (515,139,87);
INSERT INTO `Attendance` VALUES (516,140,87);
INSERT INTO `Attendance` VALUES (517,131,87);
INSERT INTO `Attendance` VALUES (518,137,87);
INSERT INTO `Attendance` VALUES (519,132,87);
INSERT INTO `Attendance` VALUES (520,155,87);
INSERT INTO `Attendance` VALUES (521,13,83);
INSERT INTO `Attendance` VALUES (522,100,89);
INSERT INTO `Attendance` VALUES (523,98,89);
INSERT INTO `Attendance` VALUES (524,101,89);
INSERT INTO `Attendance` VALUES (525,102,89);
INSERT INTO `Attendance` VALUES (526,104,89);
INSERT INTO `Attendance` VALUES (527,120,89);
INSERT INTO `Attendance` VALUES (528,67,90);
INSERT INTO `Attendance` VALUES (529,68,90);
INSERT INTO `Attendance` VALUES (530,19,90);
INSERT INTO `Attendance` VALUES (531,23,90);
INSERT INTO `Attendance` VALUES (532,29,90);
INSERT INTO `Attendance` VALUES (533,37,90);
INSERT INTO `Attendance` VALUES (534,25,90);
INSERT INTO `Attendance` VALUES (535,26,90);
INSERT INTO `Attendance` VALUES (536,21,90);
INSERT INTO `Attendance` VALUES (537,28,90);
INSERT INTO `Attendance` VALUES (538,80,90);
INSERT INTO `Attendance` VALUES (539,27,90);
INSERT INTO `Attendance` VALUES (540,65,91);
INSERT INTO `Attendance` VALUES (541,69,91);
INSERT INTO `Attendance` VALUES (542,70,91);
INSERT INTO `Attendance` VALUES (543,74,91);
INSERT INTO `Attendance` VALUES (544,63,91);
INSERT INTO `Attendance` VALUES (545,77,91);
INSERT INTO `Attendance` VALUES (546,75,91);
INSERT INTO `Attendance` VALUES (547,152,91);
INSERT INTO `Attendance` VALUES (548,109,92);
INSERT INTO `Attendance` VALUES (549,86,92);
INSERT INTO `Attendance` VALUES (550,110,92);
INSERT INTO `Attendance` VALUES (551,82,92);
INSERT INTO `Attendance` VALUES (552,81,92);
INSERT INTO `Attendance` VALUES (553,85,92);
INSERT INTO `Attendance` VALUES (554,14,92);
INSERT INTO `Attendance` VALUES (555,153,91);
INSERT INTO `Attendance` VALUES (556,1,93);
INSERT INTO `Attendance` VALUES (557,3,93);
INSERT INTO `Attendance` VALUES (558,6,93);
INSERT INTO `Attendance` VALUES (559,129,93);
INSERT INTO `Attendance` VALUES (560,7,93);
INSERT INTO `Attendance` VALUES (561,2,93);
INSERT INTO `Attendance` VALUES (562,4,93);
INSERT INTO `Attendance` VALUES (563,138,93);
INSERT INTO `Attendance` VALUES (564,5,93);
INSERT INTO `Attendance` VALUES (565,13,93);
INSERT INTO `Attendance` VALUES (566,113,94);
INSERT INTO `Attendance` VALUES (567,91,94);
INSERT INTO `Attendance` VALUES (568,94,94);
INSERT INTO `Attendance` VALUES (569,92,94);
INSERT INTO `Attendance` VALUES (570,90,94);
INSERT INTO `Attendance` VALUES (571,130,94);
INSERT INTO `Attendance` VALUES (572,93,94);
INSERT INTO `Attendance` VALUES (573,117,94);
INSERT INTO `Attendance` VALUES (574,142,94);
INSERT INTO `Attendance` VALUES (575,115,94);
INSERT INTO `Attendance` VALUES (576,96,94);
INSERT INTO `Attendance` VALUES (577,139,95);
INSERT INTO `Attendance` VALUES (578,89,95);
INSERT INTO `Attendance` VALUES (579,140,95);
INSERT INTO `Attendance` VALUES (580,155,95);
INSERT INTO `Attendance` VALUES (581,131,95);
INSERT INTO `Attendance` VALUES (582,133,95);
INSERT INTO `Attendance` VALUES (583,98,96);
INSERT INTO `Attendance` VALUES (584,103,96);
INSERT INTO `Attendance` VALUES (585,100,96);
INSERT INTO `Attendance` VALUES (586,102,96);
INSERT INTO `Attendance` VALUES (587,101,96);
INSERT INTO `Attendance` VALUES (588,99,96);
INSERT INTO `Attendance` VALUES (589,120,96);
INSERT INTO `Attendance` VALUES (590,104,96);
INSERT INTO `Attendance` VALUES (591,121,96);
INSERT INTO `Attendance` VALUES (592,41,97);
INSERT INTO `Attendance` VALUES (593,40,97);
INSERT INTO `Attendance` VALUES (594,42,97);
INSERT INTO `Attendance` VALUES (595,45,97);
INSERT INTO `Attendance` VALUES (596,43,97);
INSERT INTO `Attendance` VALUES (597,23,98);
INSERT INTO `Attendance` VALUES (598,25,98);
INSERT INTO `Attendance` VALUES (599,34,98);
INSERT INTO `Attendance` VALUES (600,22,98);
INSERT INTO `Attendance` VALUES (601,21,98);
INSERT INTO `Attendance` VALUES (602,31,98);
INSERT INTO `Attendance` VALUES (603,27,98);
INSERT INTO `Attendance` VALUES (604,19,98);
INSERT INTO `Attendance` VALUES (605,18,98);
INSERT INTO `Attendance` VALUES (606,28,98);
INSERT INTO `Attendance` VALUES (607,26,98);
INSERT INTO `Attendance` VALUES (608,67,98);
INSERT INTO `Attendance` VALUES (609,127,99);
INSERT INTO `Attendance` VALUES (610,84,99);
INSERT INTO `Attendance` VALUES (611,85,99);
INSERT INTO `Attendance` VALUES (612,83,99);
INSERT INTO `Attendance` VALUES (613,14,99);
INSERT INTO `Attendance` VALUES (614,108,99);
INSERT INTO `Attendance` VALUES (623,8,101);
INSERT INTO `Attendance` VALUES (624,129,101);
INSERT INTO `Attendance` VALUES (625,1,101);
INSERT INTO `Attendance` VALUES (626,3,101);
INSERT INTO `Attendance` VALUES (627,7,101);
INSERT INTO `Attendance` VALUES (628,6,101);
INSERT INTO `Attendance` VALUES (629,5,101);
INSERT INTO `Attendance` VALUES (630,13,101);
INSERT INTO `Attendance` VALUES (631,130,102);
INSERT INTO `Attendance` VALUES (632,96,102);
INSERT INTO `Attendance` VALUES (633,90,102);
INSERT INTO `Attendance` VALUES (634,113,102);
INSERT INTO `Attendance` VALUES (635,92,102);
INSERT INTO `Attendance` VALUES (636,93,102);
INSERT INTO `Attendance` VALUES (637,45,103);
INSERT INTO `Attendance` VALUES (638,43,103);
INSERT INTO `Attendance` VALUES (639,44,103);
INSERT INTO `Attendance` VALUES (640,40,103);
INSERT INTO `Attendance` VALUES (641,42,103);
INSERT INTO `Attendance` VALUES (642,69,105);
INSERT INTO `Attendance` VALUES (643,65,105);
INSERT INTO `Attendance` VALUES (644,105,105);
INSERT INTO `Attendance` VALUES (645,70,105);
INSERT INTO `Attendance` VALUES (646,74,105);
INSERT INTO `Attendance` VALUES (647,63,105);
INSERT INTO `Attendance` VALUES (648,34,106);
INSERT INTO `Attendance` VALUES (649,19,106);
INSERT INTO `Attendance` VALUES (650,23,106);
INSERT INTO `Attendance` VALUES (651,22,106);
INSERT INTO `Attendance` VALUES (652,26,106);
INSERT INTO `Attendance` VALUES (653,80,106);
INSERT INTO `Attendance` VALUES (654,27,106);
INSERT INTO `Attendance` VALUES (655,18,106);
INSERT INTO `Attendance` VALUES (656,67,106);
INSERT INTO `Attendance` VALUES (657,25,106);
INSERT INTO `Attendance` VALUES (658,28,106);
INSERT INTO `Attendance` VALUES (659,31,106);
INSERT INTO `Attendance` VALUES (660,82,107);
INSERT INTO `Attendance` VALUES (661,81,107);
INSERT INTO `Attendance` VALUES (662,14,107);
INSERT INTO `Attendance` VALUES (663,108,107);
INSERT INTO `Attendance` VALUES (664,83,107);
INSERT INTO `Attendance` VALUES (665,79,105);
INSERT INTO `Attendance` VALUES (666,152,105);
INSERT INTO `Attendance` VALUES (667,1,108);
INSERT INTO `Attendance` VALUES (668,3,108);
INSERT INTO `Attendance` VALUES (669,138,108);
INSERT INTO `Attendance` VALUES (670,2,108);
INSERT INTO `Attendance` VALUES (671,4,108);
INSERT INTO `Attendance` VALUES (672,7,108);
INSERT INTO `Attendance` VALUES (673,5,108);
INSERT INTO `Attendance` VALUES (674,8,108);
INSERT INTO `Attendance` VALUES (675,113,110);
INSERT INTO `Attendance` VALUES (676,91,110);
INSERT INTO `Attendance` VALUES (677,93,110);
INSERT INTO `Attendance` VALUES (678,130,110);
INSERT INTO `Attendance` VALUES (679,90,110);
INSERT INTO `Attendance` VALUES (680,92,110);
INSERT INTO `Attendance` VALUES (681,142,110);
INSERT INTO `Attendance` VALUES (682,97,110);
INSERT INTO `Attendance` VALUES (683,13,108);
INSERT INTO `Attendance` VALUES (684,99,111);
INSERT INTO `Attendance` VALUES (685,100,111);
INSERT INTO `Attendance` VALUES (686,98,111);
INSERT INTO `Attendance` VALUES (687,103,111);
INSERT INTO `Attendance` VALUES (688,143,111);
INSERT INTO `Attendance` VALUES (689,121,111);
INSERT INTO `Attendance` VALUES (690,104,111);
INSERT INTO `Attendance` VALUES (691,45,112);
INSERT INTO `Attendance` VALUES (692,43,112);
INSERT INTO `Attendance` VALUES (693,44,112);
INSERT INTO `Attendance` VALUES (694,40,112);
INSERT INTO `Attendance` VALUES (695,39,112);
INSERT INTO `Attendance` VALUES (696,41,112);
INSERT INTO `Attendance` VALUES (697,42,112);
INSERT INTO `Attendance` VALUES (698,34,113);
INSERT INTO `Attendance` VALUES (699,23,113);
INSERT INTO `Attendance` VALUES (700,25,113);
INSERT INTO `Attendance` VALUES (701,19,113);
INSERT INTO `Attendance` VALUES (702,67,113);
INSERT INTO `Attendance` VALUES (703,22,113);
INSERT INTO `Attendance` VALUES (704,21,113);
INSERT INTO `Attendance` VALUES (705,37,113);
INSERT INTO `Attendance` VALUES (706,18,113);
INSERT INTO `Attendance` VALUES (707,17,113);
INSERT INTO `Attendance` VALUES (708,27,113);
INSERT INTO `Attendance` VALUES (709,28,113);
INSERT INTO `Attendance` VALUES (710,68,113);
INSERT INTO `Attendance` VALUES (711,80,113);
INSERT INTO `Attendance` VALUES (712,35,113);
INSERT INTO `Attendance` VALUES (713,26,113);
INSERT INTO `Attendance` VALUES (714,109,114);
INSERT INTO `Attendance` VALUES (715,83,114);
INSERT INTO `Attendance` VALUES (716,82,114);
INSERT INTO `Attendance` VALUES (717,110,114);
INSERT INTO `Attendance` VALUES (718,84,114);
INSERT INTO `Attendance` VALUES (719,87,114);
INSERT INTO `Attendance` VALUES (720,127,114);
INSERT INTO `Attendance` VALUES (721,85,114);
INSERT INTO `Attendance` VALUES (722,111,114);
INSERT INTO `Attendance` VALUES (723,71,115);
INSERT INTO `Attendance` VALUES (724,63,115);
INSERT INTO `Attendance` VALUES (725,77,115);
INSERT INTO `Attendance` VALUES (726,105,115);
INSERT INTO `Attendance` VALUES (727,79,115);
INSERT INTO `Attendance` VALUES (728,66,115);
INSERT INTO `Attendance` VALUES (729,153,115);
INSERT INTO `Attendance` VALUES (730,75,115);
INSERT INTO `Attendance` VALUES (731,72,115);
INSERT INTO `Attendance` VALUES (732,69,115);
INSERT INTO `Attendance` VALUES (733,70,115);
INSERT INTO `Attendance` VALUES (734,74,115);
INSERT INTO `Attendance` VALUES (735,152,115);
INSERT INTO `Attendance` VALUES (736,73,115);
INSERT INTO `Attendance` VALUES (737,69,116);
INSERT INTO `Attendance` VALUES (738,74,116);
INSERT INTO `Attendance` VALUES (739,63,116);
INSERT INTO `Attendance` VALUES (740,152,116);
INSERT INTO `Attendance` VALUES (741,65,116);
INSERT INTO `Attendance` VALUES (742,105,116);
INSERT INTO `Attendance` VALUES (743,71,116);
INSERT INTO `Attendance` VALUES (744,77,116);
INSERT INTO `Attendance` VALUES (745,75,116);
INSERT INTO `Attendance` VALUES (746,72,116);
INSERT INTO `Attendance` VALUES (747,70,116);
INSERT INTO `Attendance` VALUES (748,19,117);
INSERT INTO `Attendance` VALUES (749,67,117);
INSERT INTO `Attendance` VALUES (750,68,117);
INSERT INTO `Attendance` VALUES (751,23,117);
INSERT INTO `Attendance` VALUES (752,25,117);
INSERT INTO `Attendance` VALUES (753,21,117);
INSERT INTO `Attendance` VALUES (754,27,117);
INSERT INTO `Attendance` VALUES (755,33,117);
INSERT INTO `Attendance` VALUES (756,28,117);
INSERT INTO `Attendance` VALUES (757,18,117);
INSERT INTO `Attendance` VALUES (758,24,117);
INSERT INTO `Attendance` VALUES (759,26,117);
INSERT INTO `Attendance` VALUES (760,156,117);
INSERT INTO `Attendance` VALUES (761,158,117);
INSERT INTO `Attendance` VALUES (762,157,117);
INSERT INTO `Attendance` VALUES (763,161,117);
INSERT INTO `Attendance` VALUES (764,159,117);
INSERT INTO `Attendance` VALUES (765,160,117);
INSERT INTO `Attendance` VALUES (766,109,118);
INSERT INTO `Attendance` VALUES (767,85,118);
INSERT INTO `Attendance` VALUES (768,87,118);
INSERT INTO `Attendance` VALUES (769,108,118);
INSERT INTO `Attendance` VALUES (770,138,119);
INSERT INTO `Attendance` VALUES (771,4,119);
INSERT INTO `Attendance` VALUES (772,6,119);
INSERT INTO `Attendance` VALUES (773,1,119);
INSERT INTO `Attendance` VALUES (774,3,119);
INSERT INTO `Attendance` VALUES (775,8,119);
INSERT INTO `Attendance` VALUES (776,2,119);
INSERT INTO `Attendance` VALUES (777,7,119);
INSERT INTO `Attendance` VALUES (778,88,120);
INSERT INTO `Attendance` VALUES (779,131,120);
INSERT INTO `Attendance` VALUES (780,136,120);
INSERT INTO `Attendance` VALUES (781,137,120);
INSERT INTO `Attendance` VALUES (782,89,120);
INSERT INTO `Attendance` VALUES (783,130,121);
INSERT INTO `Attendance` VALUES (784,93,121);
INSERT INTO `Attendance` VALUES (785,91,121);
INSERT INTO `Attendance` VALUES (786,90,121);
INSERT INTO `Attendance` VALUES (787,92,121);
INSERT INTO `Attendance` VALUES (788,96,121);
INSERT INTO `Attendance` VALUES (789,9,121);
INSERT INTO `Attendance` VALUES (790,97,121);
INSERT INTO `Attendance` VALUES (791,94,121);
INSERT INTO `Attendance` VALUES (792,117,121);
INSERT INTO `Attendance` VALUES (793,65,122);
INSERT INTO `Attendance` VALUES (794,63,122);
INSERT INTO `Attendance` VALUES (795,153,122);
INSERT INTO `Attendance` VALUES (796,71,122);
INSERT INTO `Attendance` VALUES (797,72,122);
INSERT INTO `Attendance` VALUES (798,75,122);
INSERT INTO `Attendance` VALUES (799,73,122);
INSERT INTO `Attendance` VALUES (800,87,123);
INSERT INTO `Attendance` VALUES (801,108,123);
INSERT INTO `Attendance` VALUES (802,84,123);
INSERT INTO `Attendance` VALUES (803,85,123);
INSERT INTO `Attendance` VALUES (804,34,124);
INSERT INTO `Attendance` VALUES (805,26,124);
INSERT INTO `Attendance` VALUES (806,68,124);
INSERT INTO `Attendance` VALUES (807,21,124);
INSERT INTO `Attendance` VALUES (808,23,124);
INSERT INTO `Attendance` VALUES (809,161,124);
INSERT INTO `Attendance` VALUES (810,158,124);
INSERT INTO `Attendance` VALUES (811,25,124);
INSERT INTO `Attendance` VALUES (812,159,124);
INSERT INTO `Attendance` VALUES (813,22,124);
INSERT INTO `Attendance` VALUES (814,17,124);
INSERT INTO `Attendance` VALUES (815,27,124);
INSERT INTO `Attendance` VALUES (816,37,124);
INSERT INTO `Attendance` VALUES (817,160,124);
INSERT INTO `Attendance` VALUES (818,18,124);
INSERT INTO `Attendance` VALUES (819,157,124);
INSERT INTO `Attendance` VALUES (820,1,125);
INSERT INTO `Attendance` VALUES (821,6,125);
INSERT INTO `Attendance` VALUES (822,7,125);
INSERT INTO `Attendance` VALUES (823,8,125);
INSERT INTO `Attendance` VALUES (824,2,125);
INSERT INTO `Attendance` VALUES (825,138,125);
INSERT INTO `Attendance` VALUES (826,4,125);
INSERT INTO `Attendance` VALUES (827,5,125);
INSERT INTO `Attendance` VALUES (828,83,125);
INSERT INTO `Attendance` VALUES (829,130,126);
INSERT INTO `Attendance` VALUES (830,94,126);
INSERT INTO `Attendance` VALUES (831,115,126);
INSERT INTO `Attendance` VALUES (832,91,126);
INSERT INTO `Attendance` VALUES (833,92,126);
INSERT INTO `Attendance` VALUES (834,117,126);
INSERT INTO `Attendance` VALUES (835,9,126);
INSERT INTO `Attendance` VALUES (836,96,126);
INSERT INTO `Attendance` VALUES (837,131,126);
INSERT INTO `Attendance` VALUES (838,88,127);
INSERT INTO `Attendance` VALUES (839,139,127);
INSERT INTO `Attendance` VALUES (840,89,127);
INSERT INTO `Attendance` VALUES (841,82,127);
INSERT INTO `Attendance` VALUES (842,81,127);
INSERT INTO `Attendance` VALUES (843,132,127);
INSERT INTO `Attendance` VALUES (844,69,128);
INSERT INTO `Attendance` VALUES (845,65,128);
INSERT INTO `Attendance` VALUES (846,105,128);
INSERT INTO `Attendance` VALUES (847,70,128);
INSERT INTO `Attendance` VALUES (848,74,128);
INSERT INTO `Attendance` VALUES (849,152,128);
INSERT INTO `Attendance` VALUES (850,63,128);
INSERT INTO `Attendance` VALUES (851,77,128);
INSERT INTO `Attendance` VALUES (852,153,128);
INSERT INTO `Attendance` VALUES (853,72,128);
INSERT INTO `Attendance` VALUES (854,73,128);
INSERT INTO `Attendance` VALUES (855,23,129);
INSERT INTO `Attendance` VALUES (856,25,129);
INSERT INTO `Attendance` VALUES (857,159,129);
INSERT INTO `Attendance` VALUES (858,22,129);
INSERT INTO `Attendance` VALUES (859,35,129);
INSERT INTO `Attendance` VALUES (860,160,129);
INSERT INTO `Attendance` VALUES (861,19,129);
INSERT INTO `Attendance` VALUES (862,26,129);
INSERT INTO `Attendance` VALUES (863,163,129);
INSERT INTO `Attendance` VALUES (864,158,129);
INSERT INTO `Attendance` VALUES (865,21,129);
INSERT INTO `Attendance` VALUES (866,17,129);
INSERT INTO `Attendance` VALUES (867,27,129);
INSERT INTO `Attendance` VALUES (868,157,129);
INSERT INTO `Attendance` VALUES (869,28,129);
INSERT INTO `Attendance` VALUES (870,108,130);
INSERT INTO `Attendance` VALUES (871,87,130);
INSERT INTO `Attendance` VALUES (872,109,130);
INSERT INTO `Attendance` VALUES (873,127,130);
INSERT INTO `Attendance` VALUES (874,128,130);
INSERT INTO `Attendance` VALUES (875,111,130);
INSERT INTO `Attendance` VALUES (876,85,130);
INSERT INTO `Attendance` VALUES (877,94,131);
INSERT INTO `Attendance` VALUES (878,93,131);
INSERT INTO `Attendance` VALUES (879,90,131);
INSERT INTO `Attendance` VALUES (880,91,131);
INSERT INTO `Attendance` VALUES (881,9,131);
INSERT INTO `Attendance` VALUES (882,92,131);
INSERT INTO `Attendance` VALUES (883,115,131);
INSERT INTO `Attendance` VALUES (884,113,131);
INSERT INTO `Attendance` VALUES (885,131,131);
INSERT INTO `Attendance` VALUES (886,132,131);
INSERT INTO `Attendance` VALUES (887,138,132);
INSERT INTO `Attendance` VALUES (888,4,132);
INSERT INTO `Attendance` VALUES (889,6,132);
INSERT INTO `Attendance` VALUES (890,13,132);
INSERT INTO `Attendance` VALUES (891,1,132);
INSERT INTO `Attendance` VALUES (892,8,132);
INSERT INTO `Attendance` VALUES (893,7,132);
INSERT INTO `Attendance` VALUES (894,2,132);
INSERT INTO `Attendance` VALUES (895,129,132);
INSERT INTO `Attendance` VALUES (896,3,132);
INSERT INTO `Attendance` VALUES (897,139,133);
INSERT INTO `Attendance` VALUES (898,137,133);
INSERT INTO `Attendance` VALUES (899,140,133);
INSERT INTO `Attendance` VALUES (900,69,135);
INSERT INTO `Attendance` VALUES (901,65,135);
INSERT INTO `Attendance` VALUES (902,105,135);
INSERT INTO `Attendance` VALUES (903,70,135);
INSERT INTO `Attendance` VALUES (904,74,135);
INSERT INTO `Attendance` VALUES (905,75,135);
INSERT INTO `Attendance` VALUES (906,152,135);
INSERT INTO `Attendance` VALUES (907,79,135);
INSERT INTO `Attendance` VALUES (908,77,135);
INSERT INTO `Attendance` VALUES (909,153,135);
INSERT INTO `Attendance` VALUES (910,19,137);
INSERT INTO `Attendance` VALUES (911,23,137);
INSERT INTO `Attendance` VALUES (912,67,137);
INSERT INTO `Attendance` VALUES (913,22,137);
INSERT INTO `Attendance` VALUES (914,25,137);
INSERT INTO `Attendance` VALUES (915,34,137);
INSERT INTO `Attendance` VALUES (916,21,137);
INSERT INTO `Attendance` VALUES (917,17,137);
INSERT INTO `Attendance` VALUES (918,27,137);
INSERT INTO `Attendance` VALUES (919,29,137);
INSERT INTO `Attendance` VALUES (920,157,137);
INSERT INTO `Attendance` VALUES (921,37,137);
INSERT INTO `Attendance` VALUES (922,26,137);
INSERT INTO `Attendance` VALUES (923,158,137);
INSERT INTO `Attendance` VALUES (924,28,137);
INSERT INTO `Attendance` VALUES (925,18,137);
INSERT INTO `Attendance` VALUES (926,161,137);
INSERT INTO `Attendance` VALUES (927,159,137);
INSERT INTO `Attendance` VALUES (928,35,137);
INSERT INTO `Attendance` VALUES (929,160,137);
INSERT INTO `Attendance` VALUES (930,86,138);
INSERT INTO `Attendance` VALUES (931,87,138);
INSERT INTO `Attendance` VALUES (932,84,138);
INSERT INTO `Attendance` VALUES (933,111,138);
INSERT INTO `Attendance` VALUES (934,85,138);
INSERT INTO `Attendance` VALUES (935,127,138);
INSERT INTO `Attendance` VALUES (936,109,138);
INSERT INTO `Attendance` VALUES (937,3,136);
INSERT INTO `Attendance` VALUES (938,4,136);
INSERT INTO `Attendance` VALUES (939,2,136);
INSERT INTO `Attendance` VALUES (940,138,136);
INSERT INTO `Attendance` VALUES (941,129,136);
INSERT INTO `Attendance` VALUES (942,8,136);
INSERT INTO `Attendance` VALUES (943,7,136);
INSERT INTO `Attendance` VALUES (944,83,136);
/*!40000 ALTER TABLE `Attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `BulkSale`
--

DROP TABLE IF EXISTS `BulkSale`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `BulkSale` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `start` datetime(3) NOT NULL,
  `end` datetime(3) NOT NULL,
  `shopId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `BulkSale_start_end_idx` (`start`,`end`),
  KEY `BulkSale_shopId_idx` (`shopId`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `BulkSale`
--

LOCK TABLES `BulkSale` WRITE;
/*!40000 ALTER TABLE `BulkSale` DISABLE KEYS */;
INSERT INTO `BulkSale` VALUES (1,'Weihnachten 2023','Eine Sammelbestellung mit geplanter Lieferung pünktlich zu Weihnachten','2023-10-21 00:00:00.000','2023-11-19 00:00:00.000',1);
/*!40000 ALTER TABLE `BulkSale` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Certificate`
--

DROP TABLE IF EXISTS `Certificate`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Certificate` (
  `id` int NOT NULL AUTO_INCREMENT,
  `type` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date` datetime(3) NOT NULL,
  `athleteId` int DEFAULT NULL,
  `examLocation` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `examinerId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `Certificate_athleteId_idx` (`athleteId`),
  KEY `Certificate_examinerId_idx` (`examinerId`)
) ENGINE=InnoDB AUTO_INCREMENT=52 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Certificate`
--

LOCK TABLES `Certificate` WRITE;
/*!40000 ALTER TABLE `Certificate` DISABLE KEYS */;
INSERT INTO `Certificate` VALUES (3,'DSA Gold','2023-01-12 23:00:00.000',1,'Wettringen',1);
INSERT INTO `Certificate` VALUES (4,'Seepferdchen','2023-07-16 09:55:21.370',1,'Ochtrup',2);
INSERT INTO `Certificate` VALUES (5,'DSA Silber','2023-08-13 13:53:43.708',1,'',NULL);
INSERT INTO `Certificate` VALUES (6,'DSA Bronze','2023-02-28 23:00:00.000',12,'Kombibad Borghorst',NULL);
INSERT INTO `Certificate` VALUES (7,'DSA Gold','2020-08-21 22:00:00.000',164,'Emsdetten',2);
INSERT INTO `Certificate` VALUES (8,'DSA Silber','2023-06-23 22:00:00.000',63,'',2);
INSERT INTO `Certificate` VALUES (9,'DRSA Bronze','2023-05-30 22:00:00.000',103,'Wettringen',1);
INSERT INTO `Certificate` VALUES (10,'DRSA Silber','2022-04-29 22:00:00.000',165,'Wettringen',1);
INSERT INTO `Certificate` VALUES (11,'DRSA Silber Kombi','2023-10-20 22:00:00.000',165,'Wettringen',1);
INSERT INTO `Certificate` VALUES (12,'DSA Silber','2021-07-24 22:00:00.000',153,'Neuenkirchen',2);
INSERT INTO `Certificate` VALUES (13,'DRSA Bronze','2023-11-02 23:00:00.000',98,'Wettringen',1);
INSERT INTO `Certificate` VALUES (14,'DSA Gold','2023-05-23 22:00:00.000',7,'Wettringen',1);
INSERT INTO `Certificate` VALUES (15,'DSA Gold','2023-05-23 22:00:00.000',41,'Wettringen',1);
INSERT INTO `Certificate` VALUES (16,'DSA Gold','2023-05-23 22:00:00.000',46,'Wettringen',1);
INSERT INTO `Certificate` VALUES (17,'DSA Gold','2022-10-28 22:00:00.000',9,'Wettringen',1);
INSERT INTO `Certificate` VALUES (18,'DSA Gold','2023-05-23 22:00:00.000',2,'Wettringen',1);
INSERT INTO `Certificate` VALUES (19,'DSA Gold','2023-05-23 22:00:00.000',40,'Wettringen',1);
INSERT INTO `Certificate` VALUES (20,'DSA Gold','2023-10-06 22:00:00.000',5,'Wettringen',1);
INSERT INTO `Certificate` VALUES (21,'DSA Gold','2023-10-06 22:00:00.000',138,'Wettringen',1);
INSERT INTO `Certificate` VALUES (22,'DSA Silber','2023-05-23 22:00:00.000',83,'Wettringen',1);
INSERT INTO `Certificate` VALUES (23,'DRSA Bronze','2023-11-02 23:00:00.000',104,'Wettringen',1);
INSERT INTO `Certificate` VALUES (24,'DRSA Silber','2024-01-25 23:00:00.000',167,'Wettringen',2);
INSERT INTO `Certificate` VALUES (25,'DSA Gold','2023-05-23 22:00:00.000',42,'Wettringen',1);
INSERT INTO `Certificate` VALUES (26,'DRSA Silber','2024-01-25 23:00:00.000',168,'Wettringen',1);
INSERT INTO `Certificate` VALUES (27,'DSA Silber','2023-03-02 23:00:00.000',14,'Wettringen',2);
INSERT INTO `Certificate` VALUES (28,'DSA Silber','2023-06-06 22:00:00.000',75,'Wettringen',2);
INSERT INTO `Certificate` VALUES (29,'DSA Gold','2023-06-19 22:00:00.000',94,'',2);
INSERT INTO `Certificate` VALUES (30,'DRSA Silber','2023-11-02 23:00:00.000',48,'Wettringen',1);
INSERT INTO `Certificate` VALUES (31,'DSA Gold','2022-11-29 23:00:00.000',121,'Wettringen',1);
INSERT INTO `Certificate` VALUES (32,'DRSA Silber','2022-11-24 23:00:00.000',166,'Wettringen',1);
INSERT INTO `Certificate` VALUES (33,'DRSA Silber Kombi','2023-10-20 22:00:00.000',166,'Wettringen',1);
INSERT INTO `Certificate` VALUES (34,'DRSA Bronze','2022-11-24 23:00:00.000',58,'Wettringen',1);
INSERT INTO `Certificate` VALUES (35,'DRSA Bronze','2023-05-30 22:00:00.000',102,'Wettringen',1);
INSERT INTO `Certificate` VALUES (36,'DSA Silber','2022-03-18 23:00:00.000',6,'Wettringen',1);
INSERT INTO `Certificate` VALUES (37,'DSA Gold','2023-05-23 22:00:00.000',43,'Wettringen',1);
INSERT INTO `Certificate` VALUES (38,'DSA Gold','2023-05-23 22:00:00.000',44,'Wettringen',1);
INSERT INTO `Certificate` VALUES (39,'DSA Gold','2024-02-12 23:00:00.000',93,'',2);
INSERT INTO `Certificate` VALUES (40,'DSA Gold','2023-05-23 22:00:00.000',4,'Wettringen',1);
INSERT INTO `Certificate` VALUES (41,'DRSA Bronze','2023-11-02 23:00:00.000',99,'Wettringen',1);
INSERT INTO `Certificate` VALUES (42,'DSA Silber','2023-05-23 22:00:00.000',65,'Steinfurt',2);
INSERT INTO `Certificate` VALUES (43,'DSA Silber','2023-01-06 23:00:00.000',130,'Wettringen',1);
INSERT INTO `Certificate` VALUES (44,'DSA Gold','2022-07-08 22:00:00.000',101,'',2);
INSERT INTO `Certificate` VALUES (45,'DSA Gold','2022-08-15 22:00:00.000',113,'',2);
INSERT INTO `Certificate` VALUES (46,'DSA Gold','2023-06-18 22:00:00.000',45,'',NULL);
INSERT INTO `Certificate` VALUES (47,'DSA Gold','2022-01-10 23:00:00.000',90,'',NULL);
INSERT INTO `Certificate` VALUES (48,'DSA Gold','2023-05-23 22:00:00.000',39,'Wettringen',1);
INSERT INTO `Certificate` VALUES (49,'DSA Silber','2023-05-20 22:00:00.000',8,'Wettringen',2);
INSERT INTO `Certificate` VALUES (50,'DSA Gold','2024-02-24 12:06:10.856',77,'Wettringen ',1);
INSERT INTO `Certificate` VALUES (51,'DRSA Silber','2024-01-25 23:00:00.000',166,'Wettringen',2);
/*!40000 ALTER TABLE `Certificate` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `CertificateExaminer`
--

DROP TABLE IF EXISTS `CertificateExaminer`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `CertificateExaminer` (
  `id` int NOT NULL AUTO_INCREMENT,
  `organizationId` int NOT NULL,
  `examinerName` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `examinerLicenseNumber` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `CertificateExaminer_organizationId_idx` (`organizationId`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `CertificateExaminer`
--

LOCK TABLES `CertificateExaminer` WRITE;
/*!40000 ALTER TABLE `CertificateExaminer` DISABLE KEYS */;
INSERT INTO `CertificateExaminer` VALUES (1,2,'Felix Gehring','07/181/045/16');
INSERT INTO `CertificateExaminer` VALUES (2,2,'anderer','');
/*!40000 ALTER TABLE `CertificateExaminer` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Charts`
--

DROP TABLE IF EXISTS `Charts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Charts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `model` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `config` json NOT NULL,
  `rank` int NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `organizationId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Charts_userId_idx` (`userId`),
  KEY `Charts_organizationId_idx` (`organizationId`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Charts`
--

LOCK TABLES `Charts` WRITE;
/*!40000 ALTER TABLE `Charts` DISABLE KEYS */;
INSERT INTO `Charts` VALUES (7,'DisciplineOverTime','{\"model\": \"DisciplineOverTime\", \"athleteIds\": [1, 9, 2], \"disciplineId\": 2}',1,'cljy0vk9700002o1fp4i2hl41',2);
INSERT INTO `Charts` VALUES (8,'DisciplineOverAge','{\"model\": \"DisciplineOverAge\", \"athleteIds\": [1, 9, 2], \"disciplineId\": 2}',1,'cljy0vk9700002o1fp4i2hl41',2);
INSERT INTO `Charts` VALUES (11,'DisciplineOverAge','{\"model\": \"DisciplineOverAge\", \"athleteIds\": [1, 2, 9], \"disciplineId\": 2}',1,'cljy1lc5y000a2o1fnsy7mvlp',2);
INSERT INTO `Charts` VALUES (12,'DisciplineOverTime','{\"model\": \"DisciplineOverTime\", \"athleteIds\": [1, 2, 9], \"disciplineId\": 2}',1,'cljy1lc5y000a2o1fnsy7mvlp',2);
INSERT INTO `Charts` VALUES (13,'DisciplineOverAge','{\"model\": \"DisciplineOverAge\", \"athleteIds\": [1, 2, 9], \"disciplineId\": 2}',1,'clks4xzw000038050wj4y38h5',2);
INSERT INTO `Charts` VALUES (14,'DisciplineOverAge','{\"model\": \"DisciplineOverAge\", \"athleteIds\": [12, 12], \"disciplineId\": 2}',1,'clmer5a8f0000mc0fjqyukx9l',13);
INSERT INTO `Charts` VALUES (15,'DisciplineOverTime','{\"model\": \"DisciplineOverAge\", \"athleteIds\": [1, 1], \"disciplineId\": 3}',1,'cljy1lc5y000a2o1fnsy7mvlp',2);
INSERT INTO `Charts` VALUES (16,'DisciplineOverAge','{\"model\": \"DisciplineOverAge\", \"athleteIds\": [1], \"disciplineId\": 3}',1,'cljy1lc5y000a2o1fnsy7mvlp',2);
/*!40000 ALTER TABLE `Charts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `CompetitionSquad`
--

DROP TABLE IF EXISTS `CompetitionSquad`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `CompetitionSquad` (
  `id` int NOT NULL AUTO_INCREMENT,
  `organizationId` int NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `year` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `CompetitionSquad_organizationId_idx` (`organizationId`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `CompetitionSquad`
--

LOCK TABLES `CompetitionSquad` WRITE;
/*!40000 ALTER TABLE `CompetitionSquad` DISABLE KEYS */;
INSERT INTO `CompetitionSquad` VALUES (4,2,'Förderkader',2024);
/*!40000 ALTER TABLE `CompetitionSquad` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `CustomerAddress`
--

DROP TABLE IF EXISTS `CustomerAddress`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `CustomerAddress` (
  `id` int NOT NULL AUTO_INCREMENT,
  `fullName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `addressLine1` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `addressLine2` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `postalCode` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `country` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=113 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `CustomerAddress`
--

LOCK TABLES `CustomerAddress` WRITE;
/*!40000 ALTER TABLE `CustomerAddress` DISABLE KEYS */;
INSERT INTO `CustomerAddress` VALUES (1,'John Doe','Badensche Str. 24','','10715','Berlin','DE');
INSERT INTO `CustomerAddress` VALUES (2,'John Doe','Badensche Str. 24','','10715','Berlin','DE');
INSERT INTO `CustomerAddress` VALUES (3,'Doktor Rechnung','Schweringhook 18','','48607','Ochtrup','DE');
INSERT INTO `CustomerAddress` VALUES (4,'Doktor Rechnung','Schweringhook 18','','48607','Ochtrup','DE');
INSERT INTO `CustomerAddress` VALUES (5,'John Doe','Badensche Straße 24',NULL,'10715','Berlin-Wilmersdorf','DE');
INSERT INTO `CustomerAddress` VALUES (6,'John Doe','Badensche Straße 24',NULL,'10715','Berlin-Wilmersdorf','DE');
INSERT INTO `CustomerAddress` VALUES (7,'Anton Doe','Badensche Straße 24',NULL,'10715','Berlin-Wilmersdorf','DE');
INSERT INTO `CustomerAddress` VALUES (8,'Anton Doe','Badensche Straße 24',NULL,'10715','Berlin-Wilmersdorf','DE');
INSERT INTO `CustomerAddress` VALUES (9,'Veronika Ewering','10 Werninghoker Straße',NULL,'48493','Wettringen','DE');
INSERT INTO `CustomerAddress` VALUES (10,'Veronika Ewering','10 Werninghoker Straße',NULL,'48493','Wettringen','DE');
INSERT INTO `CustomerAddress` VALUES (11,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (12,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (13,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (14,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (15,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (16,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (17,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (18,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (19,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (20,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (21,'Katharina Gehring','Schweringhook','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (22,'Katharina Gehring','Schweringhook','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (23,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (24,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (25,'Marina Storm','Wilhelm-Busch Str 18a','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (26,'Marina Storm','Wilhelm-Busch Str 18a','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (27,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (28,'Felix Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (29,'Karin Wesseling','Andorf 22','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (30,'Karin Wesseling','Andorf 22','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (31,'Sandra Boy','Harumer Weg 55','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (32,'Sandra Boy','Harumer Weg 55','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (33,'Karin Wesseling','Andorf 22','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (34,'Karin Wesseling','Andorf 22','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (35,'Philipp Rehr','Dorfbauerschaft 43','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (36,'Philipp Rehr','Dorfbauerschaft 43','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (37,'Johannes Mense','Bökerhook 30','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (38,'Johannes Mense','Bökerhook 30','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (39,'Phil Tappe','Kettelerstr.16','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (40,'Phil Tappe','Kettelerstr.16','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (41,'Sandra Boy','Harumer Weg 55','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (42,'Sandra Boy','Harumer Weg 55','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (43,'Carina Essing','Landersum 16','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (44,'Carina Essing','Landersum 16','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (45,'Nina Löcken','Offlumer Str. 19','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (46,'Nina Löcken','Offlumer Str. 19','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (47,'Bernd Schlattmann','Wester 242','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (48,'Bernd Schlattmann','Wester 242','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (49,'Anna Hilbers','Mühlendamm 51','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (50,'Anna Hilbers','Mühlendamm 51','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (51,'Birgit Krey','Wachtelstrasse 20','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (52,'Birgit Krey','Wachtelstrasse 20','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (53,'Marcel Evelt','Am Mesterkamp 42','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (54,'Marcel Evelt','Am Mesterkamp 42','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (55,'Sarah Oude Kempers','Geschwister-Scholl-Strasse 22','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (56,'Sarah Oude Kempers','Geschwister-Scholl-Strasse 22','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (57,'Jutta Hüwe','Willy-Brandt-Str. 4','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (58,'Jutta Hüwe','Willy-Brandt-Str. 4','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (59,'Stefanie Schürmann','Brechte 11','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (60,'Stefanie Schürmann','Brechte 11','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (61,'Sandra Spenrath','Frielingsweg 5','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (62,'Sandra Spenrath','Frielingsweg 5','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (63,'Tom Zurhorst','Welberger Damm 48','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (64,'Tom Zurhorst','Welberger Damm 48','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (65,'Louisa Rabbers','Hagebuttenweg 3','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (66,'Louisa Rabbers','Hagebuttenweg 3','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (67,'Marcel van den Berg','Schützenstraße 27b','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (68,'Marcel van den Berg','Schützenstraße 27b','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (69,'Anna-Lena Harink','Wacholderweg 10','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (70,'Anna-Lena Harink','Wacholderweg 10','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (71,'Andrea Schlätker','Klein-Haddorf 1','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (72,'Andrea Schlätker','Klein-Haddorf 1','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (73,'Nadine Ruhkamp','Rilkestraße 15','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (74,'Nadine Ruhkamp','Rilkestraße 15','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (75,'Tanja Lansmann','Roggenkamp 20','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (76,'Tanja Lansmann','Roggenkamp 20','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (77,'Bennet Kempers','Gronauer Str. 45','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (78,'Bennet Kempers','Gronauer Str. 45','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (79,'Lorenz Reinecke','Brechte  13','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (80,'Lorenz Reinecke','Brechte  13','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (81,'Nick Essing','Fliederstraße 13','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (82,'Nick Essing','Fliederstraße 13','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (83,'Nadine Ruhkamp','Rilkestraße 15','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (84,'Nadine Ruhkamp','Rilkestraße 15','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (85,'Sandra Linnemann','Werninghoker Str. 67','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (86,'Sandra Linnemann','Werninghoker Str. 67','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (87,'Christiane Schinor','Anne-Frank-Ring 130','','48565','Steinfurt','Deutschland');
INSERT INTO `CustomerAddress` VALUES (88,'Christiane Schinor','Anne-Frank-Ring 130','','48565','Steinfurt','Deutschland');
INSERT INTO `CustomerAddress` VALUES (89,'Nadine Jürriens-Modrezewski','Schützenstr. 25a','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (90,'Nadine Jürriens-Modrezewski','Schützenstr. 25a','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (91,'Jonas Homann','Franz-Sellhorst-Strasse 12','','48432','Rheine','Deutschland');
INSERT INTO `CustomerAddress` VALUES (92,'Jonas Homann','Franz-Sellhorst-Strasse 12','','48432','Rheine','Deutschland');
INSERT INTO `CustomerAddress` VALUES (93,'Anna Schlenz','Waldweg 10','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (94,'Anna Schlenz','Waldweg 10','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (95,'Julian Linnemann','Vollenbrok 19','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (96,'Julian Linnemann','Vollenbrok 19','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (97,'Anke Klöckner','Friedenstraße 24','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (98,'Anke Klöckner','Friedenstraße 24','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (99,'Nico Geisler','Schillerstraße, 53','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (100,'Nico Geisler','Schillerstraße, 53','','48485','Neuenkirchen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (101,'Anke Potthoff','Theodor-Heuss-Str. 4','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (102,'Anke Potthoff','Theodor-Heuss-Str. 4','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (103,'Katharina Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (104,'Katharina Gehring','Schweringhook 18','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (105,'Petra Linnemann','Prozessionsweg 16','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (106,'Petra Linnemann','Prozessionsweg 16','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (107,'Heike Kraft','Haddorf 53','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (108,'Heike Kraft','Haddorf 53','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (109,'Christiane Schulte-Sutrum','Mohringhook 11','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (110,'Christiane Schulte-Sutrum','Mohringhook 11','','48607','Ochtrup','Deutschland');
INSERT INTO `CustomerAddress` VALUES (111,'Dagmar Dolleck','Bonhoefferstr. 7','','48493','Wettringen','Deutschland');
INSERT INTO `CustomerAddress` VALUES (112,'Dagmar Dolleck','Bonhoefferstr. 7','','48493','Wettringen','Deutschland');
/*!40000 ALTER TABLE `CustomerAddress` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `DLRGGliederung`
--

DROP TABLE IF EXISTS `DLRGGliederung`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `DLRGGliederung` (
  `id` int NOT NULL AUTO_INCREMENT,
  `landesverband` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `bezirk` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `DLRGGliederung`
--

LOCK TABLES `DLRGGliederung` WRITE;
/*!40000 ALTER TABLE `DLRGGliederung` DISABLE KEYS */;
INSERT INTO `DLRGGliederung` VALUES (1,'','','');
INSERT INTO `DLRGGliederung` VALUES (2,'Westfalen','Steinfurt','Neuenkirchen/Wettringen');
INSERT INTO `DLRGGliederung` VALUES (4,'','','');
INSERT INTO `DLRGGliederung` VALUES (5,'','','GLOBAL');
INSERT INTO `DLRGGliederung` VALUES (6,'','','');
INSERT INTO `DLRGGliederung` VALUES (7,'','','');
INSERT INTO `DLRGGliederung` VALUES (8,'','','');
INSERT INTO `DLRGGliederung` VALUES (9,'','','DLRG NKW');
INSERT INTO `DLRGGliederung` VALUES (10,'','','DLRG NKW ');
INSERT INTO `DLRGGliederung` VALUES (11,'','','DLRG NKW ');
INSERT INTO `DLRGGliederung` VALUES (12,'','','');
INSERT INTO `DLRGGliederung` VALUES (13,'','','');
INSERT INTO `DLRGGliederung` VALUES (14,'','','');
/*!40000 ALTER TABLE `DLRGGliederung` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Discipline`
--

DROP TABLE IF EXISTS `Discipline`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Discipline` (
  `id` int NOT NULL AUTO_INCREMENT,
  `value` int NOT NULL,
  `unit` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `measuredUnit` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `what` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `organizationId` int NOT NULL,
  `global` tinyint(1) NOT NULL,
  `archived` tinyint(1) NOT NULL DEFAULT '0',
  `laneLengthMeters` int DEFAULT NULL,
  `lowerIsBetter` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `Discipline_organizationId_idx` (`organizationId`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Discipline`
--

LOCK TABLES `Discipline` WRITE;
/*!40000 ALTER TABLE `Discipline` DISABLE KEYS */;
INSERT INTO `Discipline` VALUES (1,200,'METERS','HUNDREDTH_OF_A_SECOND','Hindernis',5,1,0,25,1);
INSERT INTO `Discipline` VALUES (2,25,'METERS','HUNDREDTH_OF_A_SECOND','Freistil',5,1,0,25,1);
INSERT INTO `Discipline` VALUES (3,50,'METERS','HUNDREDTH_OF_A_SECOND','Freistil',5,1,0,25,1);
INSERT INTO `Discipline` VALUES (4,50,'METERS','HUNDREDTH_OF_A_SECOND','Hindernis',5,1,0,25,1);
INSERT INTO `Discipline` VALUES (5,50,'METERS','HUNDREDTH_OF_A_SECOND','Kombi (25m F, 25m RoA)',5,1,0,25,1);
INSERT INTO `Discipline` VALUES (6,50,'METERS','HUNDREDTH_OF_A_SECOND','Freistil Flossen',5,1,0,25,1);
/*!40000 ALTER TABLE `Discipline` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `DocumentUploadForm`
--

DROP TABLE IF EXISTS `DocumentUploadForm`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `DocumentUploadForm` (
  `id` int NOT NULL AUTO_INCREMENT,
  `organizationId` int NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `expiredAt` datetime(3) DEFAULT NULL,
  `type` enum('HEALTH_STATUS_SELF_CERTIFICATION') COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `DocumentUploadForm_slug_key` (`slug`),
  KEY `DocumentUploadForm_organizationId_idx` (`organizationId`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `DocumentUploadForm`
--

LOCK TABLES `DocumentUploadForm` WRITE;
/*!40000 ALTER TABLE `DocumentUploadForm` DISABLE KEYS */;
INSERT INTO `DocumentUploadForm` VALUES (1,2,'2024-02-16 09:29:25.144',NULL,'HEALTH_STATUS_SELF_CERTIFICATION','nkw-health');
/*!40000 ALTER TABLE `DocumentUploadForm` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Email`
--

DROP TABLE IF EXISTS `Email`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Email` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `athleteId` int DEFAULT NULL,
  `athleteContactId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `Email_athleteId_idx` (`athleteId`),
  KEY `Email_athleteContactId_idx` (`athleteContactId`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Email`
--

LOCK TABLES `Email` WRITE;
/*!40000 ALTER TABLE `Email` DISABLE KEYS */;
INSERT INTO `Email` VALUES (2,'katharinagehring@gmx.net',NULL,2);
INSERT INTO `Email` VALUES (5,'mail@felix-gehring.de',NULL,1);
/*!40000 ALTER TABLE `Email` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Invitation`
--

DROP TABLE IF EXISTS `Invitation`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Invitation` (
  `id` int NOT NULL AUTO_INCREMENT,
  `token` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `expiredAt` datetime(3) NOT NULL,
  `organizationId` int NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Invitation_token_key` (`token`),
  KEY `Invitation_organizationId_idx` (`organizationId`),
  KEY `Invitation_userId_idx` (`userId`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Invitation`
--

LOCK TABLES `Invitation` WRITE;
/*!40000 ALTER TABLE `Invitation` DISABLE KEYS */;
/*!40000 ALTER TABLE `Invitation` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Item`
--

DROP TABLE IF EXISTS `Item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Item` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `shopId` int DEFAULT NULL,
  `shippingMethod` enum('DELIVERY','PICKUP') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PICKUP',
  `generalAvailabilityEnd` datetime(3) DEFAULT NULL,
  `generalAvailabilityStart` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `Item_shopId_idx` (`shopId`),
  KEY `Item_generalAvailabilityStart_generalAvailabilityEnd_idx` (`generalAvailabilityStart`,`generalAvailabilityEnd`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Item`
--

LOCK TABLES `Item` WRITE;
/*!40000 ALTER TABLE `Item` DISABLE KEYS */;
INSERT INTO `Item` VALUES (1,'T-Shirt','Unser Vereins-T-Shirt mit dem Aufdruck \"DLRG Nk/W\" auf der Brust und dem großen Logo auf dem Rücken',1,'PICKUP',NULL,NULL);
INSERT INTO `Item` VALUES (2,'Badekappe','Die Badekappe mit dem Vereinslogo',1,'PICKUP',NULL,'2023-10-20 00:00:00.000');
INSERT INTO `Item` VALUES (3,'Vereinslogo, nur Veredelung','In speziellen Fällen, wie angepasster Wettkampfausrüstung können wir diese, zusammen mit einer Sammelbestellung zur Veredelung geben und mit dem Vereinslogo bedrucken lassen. Es ist allerdings absolut notwendig, uns vor der Bestellung Bescheid zu geben und die Details zu klären.',1,'PICKUP',NULL,NULL);
INSERT INTO `Item` VALUES (4,'Shorts Profi 2.0','Shorts mit Reißverschlusstaschen ohne Innenslip',1,'PICKUP',NULL,NULL);
INSERT INTO `Item` VALUES (5,'Kapuzensweat Base','70 % Baumwolle (Bio), 30 % Polyester (recycelt)',1,'PICKUP',NULL,NULL);
INSERT INTO `Item` VALUES (6,'Kapuzensweat Premium Basics','81 % Polyester, 14 % Viskose, 5 % Elasthan',1,'PICKUP',NULL,NULL);
INSERT INTO `Item` VALUES (7,'Jogginghose Base','70 % Baumwolle (Bio), 30 % Polyester (recycelt)',1,'PICKUP',NULL,NULL);
INSERT INTO `Item` VALUES (8,'Jogginghose Premium Basics','81 % Polyester, 14 % Viskose, 5 % Elasthan',1,'PICKUP',NULL,NULL);
/*!40000 ALTER TABLE `Item` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ItemBulkSale`
--

DROP TABLE IF EXISTS `ItemBulkSale`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ItemBulkSale` (
  `itemId` int NOT NULL,
  `bulkSaleId` int NOT NULL,
  PRIMARY KEY (`itemId`,`bulkSaleId`),
  KEY `ItemBulkSale_itemId_idx` (`itemId`),
  KEY `ItemBulkSale_bulkSaleId_idx` (`bulkSaleId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ItemBulkSale`
--

LOCK TABLES `ItemBulkSale` WRITE;
/*!40000 ALTER TABLE `ItemBulkSale` DISABLE KEYS */;
INSERT INTO `ItemBulkSale` VALUES (1,1);
INSERT INTO `ItemBulkSale` VALUES (3,1);
INSERT INTO `ItemBulkSale` VALUES (4,1);
INSERT INTO `ItemBulkSale` VALUES (5,1);
INSERT INTO `ItemBulkSale` VALUES (6,1);
INSERT INTO `ItemBulkSale` VALUES (7,1);
INSERT INTO `ItemBulkSale` VALUES (8,1);
/*!40000 ALTER TABLE `ItemBulkSale` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ItemCombination`
--

DROP TABLE IF EXISTS `ItemCombination`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ItemCombination` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sizeId` int NOT NULL,
  `variantId` int NOT NULL,
  `price` double NOT NULL,
  `stock` int DEFAULT NULL,
  `itemId` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ItemCombination_sizeId_variantId_itemId_key` (`sizeId`,`variantId`,`itemId`),
  KEY `ItemCombination_variantId_idx` (`variantId`),
  KEY `ItemCombination_itemId_idx` (`itemId`)
) ENGINE=InnoDB AUTO_INCREMENT=73 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ItemCombination`
--

LOCK TABLES `ItemCombination` WRITE;
/*!40000 ALTER TABLE `ItemCombination` DISABLE KEYS */;
INSERT INTO `ItemCombination` VALUES (1,1,1,23,NULL,1);
INSERT INTO `ItemCombination` VALUES (2,9,1,23,NULL,1);
INSERT INTO `ItemCombination` VALUES (3,8,1,23,NULL,1);
INSERT INTO `ItemCombination` VALUES (4,7,1,23,NULL,1);
INSERT INTO `ItemCombination` VALUES (5,6,1,23,NULL,1);
INSERT INTO `ItemCombination` VALUES (6,5,1,23,NULL,1);
INSERT INTO `ItemCombination` VALUES (7,4,1,23,NULL,1);
INSERT INTO `ItemCombination` VALUES (8,3,1,23,NULL,1);
INSERT INTO `ItemCombination` VALUES (9,2,1,23,NULL,1);
INSERT INTO `ItemCombination` VALUES (10,10,1,23,NULL,1);
INSERT INTO `ItemCombination` VALUES (11,999999,1,6,6,2);
INSERT INTO `ItemCombination` VALUES (12,999999,2,5,NULL,3);
INSERT INTO `ItemCombination` VALUES (13,1,4,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (14,2,4,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (15,3,4,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (16,4,4,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (17,6,1,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (18,7,1,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (19,8,1,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (20,9,1,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (21,10,1,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (22,1000006,1,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (23,1000000,3,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (24,1000001,3,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (25,1000002,3,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (26,1000003,3,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (27,1000004,3,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (28,1000005,3,22,NULL,4);
INSERT INTO `ItemCombination` VALUES (29,1,4,37,NULL,5);
INSERT INTO `ItemCombination` VALUES (30,2,4,37,NULL,5);
INSERT INTO `ItemCombination` VALUES (31,3,4,37,NULL,5);
INSERT INTO `ItemCombination` VALUES (32,4,4,37,NULL,5);
INSERT INTO `ItemCombination` VALUES (33,6,1,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (34,7,1,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (35,8,1,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (36,9,1,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (37,10,1,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (38,1000006,1,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (39,1000000,3,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (40,1000001,3,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (41,1000002,3,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (42,1000003,3,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (43,1000004,3,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (44,1000005,3,49,NULL,6);
INSERT INTO `ItemCombination` VALUES (45,6,1,40,NULL,5);
INSERT INTO `ItemCombination` VALUES (46,7,1,40,NULL,5);
INSERT INTO `ItemCombination` VALUES (47,8,1,40,NULL,5);
INSERT INTO `ItemCombination` VALUES (48,9,1,40,NULL,5);
INSERT INTO `ItemCombination` VALUES (49,10,1,40,NULL,5);
INSERT INTO `ItemCombination` VALUES (50,1000006,1,40,NULL,5);
INSERT INTO `ItemCombination` VALUES (51,1,4,28,NULL,7);
INSERT INTO `ItemCombination` VALUES (52,2,4,28,NULL,7);
INSERT INTO `ItemCombination` VALUES (53,3,4,28,NULL,7);
INSERT INTO `ItemCombination` VALUES (54,4,4,28,NULL,7);
INSERT INTO `ItemCombination` VALUES (55,6,1,31,NULL,7);
INSERT INTO `ItemCombination` VALUES (56,7,1,31,NULL,7);
INSERT INTO `ItemCombination` VALUES (57,8,1,31,NULL,7);
INSERT INTO `ItemCombination` VALUES (58,9,1,31,NULL,7);
INSERT INTO `ItemCombination` VALUES (59,10,1,31,NULL,7);
INSERT INTO `ItemCombination` VALUES (60,1000006,1,31,NULL,7);
INSERT INTO `ItemCombination` VALUES (61,6,1,43,NULL,8);
INSERT INTO `ItemCombination` VALUES (62,7,1,43,NULL,8);
INSERT INTO `ItemCombination` VALUES (63,8,1,43,NULL,8);
INSERT INTO `ItemCombination` VALUES (64,9,1,43,NULL,8);
INSERT INTO `ItemCombination` VALUES (65,10,1,43,NULL,8);
INSERT INTO `ItemCombination` VALUES (66,1000006,1,43,NULL,8);
INSERT INTO `ItemCombination` VALUES (67,1000000,3,43,NULL,8);
INSERT INTO `ItemCombination` VALUES (68,1000001,3,43,NULL,8);
INSERT INTO `ItemCombination` VALUES (69,1000002,3,43,NULL,8);
INSERT INTO `ItemCombination` VALUES (70,1000003,3,43,NULL,8);
INSERT INTO `ItemCombination` VALUES (71,1000004,3,43,NULL,8);
INSERT INTO `ItemCombination` VALUES (72,1000005,3,43,NULL,8);
/*!40000 ALTER TABLE `ItemCombination` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ItemImage`
--

DROP TABLE IF EXISTS `ItemImage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ItemImage` (
  `id` int NOT NULL AUTO_INCREMENT,
  `src` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `alt` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `width` int DEFAULT NULL,
  `height` int DEFAULT NULL,
  `itemId` int DEFAULT NULL,
  `itemCombinationId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ItemImage_itemId_idx` (`itemId`),
  KEY `ItemImage_itemCombinationId_idx` (`itemCombinationId`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ItemImage`
--

LOCK TABLES `ItemImage` WRITE;
/*!40000 ALTER TABLE `ItemImage` DISABLE KEYS */;
INSERT INTO `ItemImage` VALUES (1,'/shop/neuenkirchen-wettringen/t-shirt.png','T-Shirt Nk/W',1652,1217,1,NULL);
INSERT INTO `ItemImage` VALUES (2,'/shop/neuenkirchen-wettringen/badekappe.png','Badekappe Nk/W',1307,1027,2,NULL);
INSERT INTO `ItemImage` VALUES (3,'/shop/neuenkirchen-wettringen/doppelt_spitze_schwan_rund.png',NULL,NULL,NULL,3,NULL);
INSERT INTO `ItemImage` VALUES (4,'/shop/neuenkirchen-wettringen/shorts-profi.png',NULL,NULL,NULL,4,NULL);
INSERT INTO `ItemImage` VALUES (5,'/shop/neuenkirchen-wettringen/kapuzensweat-kinder.png',NULL,NULL,NULL,5,NULL);
INSERT INTO `ItemImage` VALUES (6,'/shop/neuenkirchen-wettringen/kapuzensweat-erwachsene.png',NULL,NULL,NULL,6,NULL);
INSERT INTO `ItemImage` VALUES (7,'/shop/neuenkirchen-wettringen/jogginghose-base.png',NULL,NULL,NULL,7,NULL);
INSERT INTO `ItemImage` VALUES (8,'/shop/neuenkirchen-wettringen/jogginghose-premium.png',NULL,NULL,NULL,8,NULL);
/*!40000 ALTER TABLE `ItemImage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ItemSize`
--

DROP TABLE IF EXISTS `ItemSize`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ItemSize` (
  `id` int NOT NULL AUTO_INCREMENT,
  `label` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `shopId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ItemSize_shopId_idx` (`shopId`)
) ENGINE=InnoDB AUTO_INCREMENT=1000007 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ItemSize`
--

LOCK TABLES `ItemSize` WRITE;
/*!40000 ALTER TABLE `ItemSize` DISABLE KEYS */;
INSERT INTO `ItemSize` VALUES (1,'128',1);
INSERT INTO `ItemSize` VALUES (2,'140',1);
INSERT INTO `ItemSize` VALUES (3,'152',1);
INSERT INTO `ItemSize` VALUES (4,'164',1);
INSERT INTO `ItemSize` VALUES (5,'XS',1);
INSERT INTO `ItemSize` VALUES (6,'S',1);
INSERT INTO `ItemSize` VALUES (7,'M',1);
INSERT INTO `ItemSize` VALUES (8,'L',1);
INSERT INTO `ItemSize` VALUES (9,'XL',1);
INSERT INTO `ItemSize` VALUES (10,'XXL',1);
INSERT INTO `ItemSize` VALUES (999999,'Einheitsgröße',1);
INSERT INTO `ItemSize` VALUES (1000000,'34',1);
INSERT INTO `ItemSize` VALUES (1000001,'36',1);
INSERT INTO `ItemSize` VALUES (1000002,'38',1);
INSERT INTO `ItemSize` VALUES (1000003,'40',1);
INSERT INTO `ItemSize` VALUES (1000004,'42',1);
INSERT INTO `ItemSize` VALUES (1000005,'44',1);
INSERT INTO `ItemSize` VALUES (1000006,'3XL',1);
/*!40000 ALTER TABLE `ItemSize` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ItemVariant`
--

DROP TABLE IF EXISTS `ItemVariant`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ItemVariant` (
  `id` int NOT NULL AUTO_INCREMENT,
  `label` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `shopId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ItemVariant_shopId_idx` (`shopId`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ItemVariant`
--

LOCK TABLES `ItemVariant` WRITE;
/*!40000 ALTER TABLE `ItemVariant` DISABLE KEYS */;
INSERT INTO `ItemVariant` VALUES (1,'Unisex',1);
INSERT INTO `ItemVariant` VALUES (2,'einheitlich',1);
INSERT INTO `ItemVariant` VALUES (3,'Damen',1);
INSERT INTO `ItemVariant` VALUES (4,'Kinder',1);
/*!40000 ALTER TABLE `ItemVariant` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Membership`
--

DROP TABLE IF EXISTS `Membership`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Membership` (
  `id` int NOT NULL AUTO_INCREMENT,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `role` enum('OWNER','ADMIN','COACH') COLLATE utf8mb4_unicode_ci NOT NULL,
  `organizationId` int NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Membership_organizationId_userId_key` (`organizationId`,`userId`),
  KEY `Membership_organizationId_idx` (`organizationId`),
  KEY `Membership_userId_idx` (`userId`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Membership`
--

LOCK TABLES `Membership` WRITE;
/*!40000 ALTER TABLE `Membership` DISABLE KEYS */;
INSERT INTO `Membership` VALUES (1,'2023-07-11 08:20:33.269','OWNER',1,'cljy0vk9700002o1fp4i2hl41');
INSERT INTO `Membership` VALUES (2,'2023-07-11 08:22:36.679','OWNER',2,'cljy0vk9700002o1fp4i2hl41');
INSERT INTO `Membership` VALUES (4,'2023-07-11 08:40:36.287','OWNER',4,'cljy1lc5y000a2o1fnsy7mvlp');
INSERT INTO `Membership` VALUES (5,'2023-07-11 08:41:36.647','OWNER',2,'cljy1lc5y000a2o1fnsy7mvlp');
INSERT INTO `Membership` VALUES (6,'2023-07-27 20:31:33.823','OWNER',5,'cljy1lc5y000a2o1fnsy7mvlp');
INSERT INTO `Membership` VALUES (8,'2023-08-01 10:07:30.580','OWNER',7,'clks4xzw000038050wj4y38h5');
INSERT INTO `Membership` VALUES (9,'2023-08-01 13:57:18.362','COACH',2,'clks4xzw000038050wj4y38h5');
INSERT INTO `Membership` VALUES (10,'2023-08-02 09:03:16.459','OWNER',8,'clkti38bo0000l70f7s2jht0n');
INSERT INTO `Membership` VALUES (12,'2023-08-02 12:20:37.423','OWNER',10,'clkti38bo0000l70f7s2jht0n');
INSERT INTO `Membership` VALUES (13,'2023-08-02 12:20:38.660','OWNER',11,'clkti38bo0000l70f7s2jht0n');
INSERT INTO `Membership` VALUES (14,'2023-08-13 19:06:27.083','OWNER',12,'cll9thawg00002o46bq3mwqos');
INSERT INTO `Membership` VALUES (15,'2023-09-11 10:39:40.825','OWNER',13,'clmer5a8f0000mc0fjqyukx9l');
INSERT INTO `Membership` VALUES (16,'2023-09-20 13:30:20.751','ADMIN',2,'clmer5a8f0000mc0fjqyukx9l');
INSERT INTO `Membership` VALUES (17,'2023-11-21 20:30:18.462','OWNER',14,'clp8sibf40000l50f94q0mnng');
/*!40000 ALTER TABLE `Membership` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `OrderedItem`
--

DROP TABLE IF EXISTS `OrderedItem`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `OrderedItem` (
  `id` int NOT NULL AUTO_INCREMENT,
  `itemId` int NOT NULL,
  `price` double NOT NULL,
  `shippingMethod` enum('DELIVERY','PICKUP') COLLATE utf8mb4_unicode_ci NOT NULL,
  `itemVariantId` int NOT NULL,
  `itemSizeId` int NOT NULL,
  `orderId` int DEFAULT NULL,
  `itemCombinationId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `OrderedItem_itemId_idx` (`itemId`),
  KEY `OrderedItem_itemVariantId_idx` (`itemVariantId`),
  KEY `OrderedItem_itemSizeId_idx` (`itemSizeId`),
  KEY `OrderedItem_orderId_idx` (`orderId`),
  KEY `OrderedItem_itemCombinationId_idx` (`itemCombinationId`)
) ENGINE=InnoDB AUTO_INCREMENT=147 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `OrderedItem`
--

LOCK TABLES `OrderedItem` WRITE;
/*!40000 ALTER TABLE `OrderedItem` DISABLE KEYS */;
INSERT INTO `OrderedItem` VALUES (1,1,16,'PICKUP',1,1,1,1);
INSERT INTO `OrderedItem` VALUES (2,1,16,'PICKUP',1,1,1,1);
INSERT INTO `OrderedItem` VALUES (3,1,16,'PICKUP',1,1,2,1);
INSERT INTO `OrderedItem` VALUES (4,1,16,'PICKUP',1,1,2,1);
INSERT INTO `OrderedItem` VALUES (5,1,16,'PICKUP',1,1,3,1);
INSERT INTO `OrderedItem` VALUES (6,1,16,'PICKUP',1,1,3,1);
INSERT INTO `OrderedItem` VALUES (7,1,16,'PICKUP',1,1,4,1);
INSERT INTO `OrderedItem` VALUES (8,1,16,'PICKUP',1,1,4,1);
INSERT INTO `OrderedItem` VALUES (9,1,16,'PICKUP',1,7,5,4);
INSERT INTO `OrderedItem` VALUES (10,1,16,'PICKUP',1,2,6,9);
INSERT INTO `OrderedItem` VALUES (11,1,17,'PICKUP',1,3,6,8);
INSERT INTO `OrderedItem` VALUES (12,1,16,'PICKUP',1,4,6,7);
INSERT INTO `OrderedItem` VALUES (13,1,16,'PICKUP',1,5,6,6);
INSERT INTO `OrderedItem` VALUES (14,1,17,'PICKUP',1,3,7,8);
INSERT INTO `OrderedItem` VALUES (15,1,16,'PICKUP',1,6,8,5);
INSERT INTO `OrderedItem` VALUES (16,1,16,'PICKUP',1,10,8,10);
INSERT INTO `OrderedItem` VALUES (17,1,16,'PICKUP',1,6,9,5);
INSERT INTO `OrderedItem` VALUES (18,1,16,'PICKUP',1,10,9,10);
INSERT INTO `OrderedItem` VALUES (19,1,16,'PICKUP',1,2,10,9);
INSERT INTO `OrderedItem` VALUES (20,2,6,'PICKUP',1,999999,11,11);
INSERT INTO `OrderedItem` VALUES (21,3,5,'PICKUP',2,999999,12,12);
INSERT INTO `OrderedItem` VALUES (22,3,5,'PICKUP',2,999999,13,12);
INSERT INTO `OrderedItem` VALUES (23,3,5,'PICKUP',2,999999,14,12);
INSERT INTO `OrderedItem` VALUES (24,3,5,'PICKUP',2,999999,15,12);
INSERT INTO `OrderedItem` VALUES (25,3,5,'PICKUP',2,999999,16,12);
INSERT INTO `OrderedItem` VALUES (26,1,23,'PICKUP',1,6,17,5);
INSERT INTO `OrderedItem` VALUES (27,2,6,'PICKUP',1,999999,17,11);
INSERT INTO `OrderedItem` VALUES (28,4,22,'PICKUP',4,1,17,13);
INSERT INTO `OrderedItem` VALUES (29,4,22,'PICKUP',3,1000003,17,26);
INSERT INTO `OrderedItem` VALUES (30,6,49,'PICKUP',1,6,18,33);
INSERT INTO `OrderedItem` VALUES (31,4,22,'PICKUP',3,1000000,18,23);
INSERT INTO `OrderedItem` VALUES (32,4,22,'PICKUP',3,1000004,18,27);
INSERT INTO `OrderedItem` VALUES (33,8,43,'PICKUP',3,1000002,18,69);
INSERT INTO `OrderedItem` VALUES (34,1,23,'PICKUP',1,7,19,4);
INSERT INTO `OrderedItem` VALUES (35,4,22,'PICKUP',1,7,19,18);
INSERT INTO `OrderedItem` VALUES (36,1,23,'PICKUP',1,1,20,1);
INSERT INTO `OrderedItem` VALUES (37,5,37,'PICKUP',4,2,21,30);
INSERT INTO `OrderedItem` VALUES (38,5,37,'PICKUP',4,3,21,31);
INSERT INTO `OrderedItem` VALUES (39,1,23,'PICKUP',1,6,22,5);
INSERT INTO `OrderedItem` VALUES (40,6,49,'PICKUP',1,8,22,35);
INSERT INTO `OrderedItem` VALUES (41,6,49,'PICKUP',3,1000002,22,41);
INSERT INTO `OrderedItem` VALUES (42,1,23,'PICKUP',1,8,22,3);
INSERT INTO `OrderedItem` VALUES (43,5,37,'PICKUP',4,2,23,30);
INSERT INTO `OrderedItem` VALUES (44,5,37,'PICKUP',4,3,23,31);
INSERT INTO `OrderedItem` VALUES (45,4,22,'PICKUP',1,6,24,17);
INSERT INTO `OrderedItem` VALUES (46,5,37,'PICKUP',4,3,25,31);
INSERT INTO `OrderedItem` VALUES (47,1,23,'PICKUP',1,3,26,8);
INSERT INTO `OrderedItem` VALUES (48,5,37,'PICKUP',4,3,26,31);
INSERT INTO `OrderedItem` VALUES (49,7,28,'PICKUP',4,3,26,53);
INSERT INTO `OrderedItem` VALUES (50,4,22,'PICKUP',4,3,26,15);
INSERT INTO `OrderedItem` VALUES (51,1,23,'PICKUP',1,6,27,5);
INSERT INTO `OrderedItem` VALUES (52,1,23,'PICKUP',1,8,27,3);
INSERT INTO `OrderedItem` VALUES (53,6,49,'PICKUP',1,8,27,35);
INSERT INTO `OrderedItem` VALUES (54,6,49,'PICKUP',3,1000002,27,41);
INSERT INTO `OrderedItem` VALUES (55,5,37,'PICKUP',4,2,28,30);
INSERT INTO `OrderedItem` VALUES (56,5,40,'PICKUP',1,7,29,46);
INSERT INTO `OrderedItem` VALUES (57,4,22,'PICKUP',1,7,29,18);
INSERT INTO `OrderedItem` VALUES (58,1,23,'PICKUP',1,7,29,4);
INSERT INTO `OrderedItem` VALUES (59,5,37,'PICKUP',4,3,30,31);
INSERT INTO `OrderedItem` VALUES (60,1,23,'PICKUP',1,3,30,8);
INSERT INTO `OrderedItem` VALUES (61,7,28,'PICKUP',4,3,30,53);
INSERT INTO `OrderedItem` VALUES (62,4,22,'PICKUP',4,3,30,15);
INSERT INTO `OrderedItem` VALUES (63,4,22,'PICKUP',3,1000003,31,26);
INSERT INTO `OrderedItem` VALUES (64,1,23,'PICKUP',1,4,32,7);
INSERT INTO `OrderedItem` VALUES (65,4,22,'PICKUP',4,3,32,15);
INSERT INTO `OrderedItem` VALUES (66,5,37,'PICKUP',4,4,32,32);
INSERT INTO `OrderedItem` VALUES (67,5,37,'PICKUP',4,3,33,31);
INSERT INTO `OrderedItem` VALUES (68,7,28,'PICKUP',4,3,33,53);
INSERT INTO `OrderedItem` VALUES (69,5,37,'PICKUP',4,3,34,31);
INSERT INTO `OrderedItem` VALUES (70,5,37,'PICKUP',4,4,34,32);
INSERT INTO `OrderedItem` VALUES (71,7,28,'PICKUP',4,2,34,52);
INSERT INTO `OrderedItem` VALUES (72,7,28,'PICKUP',4,4,34,54);
INSERT INTO `OrderedItem` VALUES (73,1,23,'PICKUP',1,2,35,9);
INSERT INTO `OrderedItem` VALUES (74,7,28,'PICKUP',4,1,35,51);
INSERT INTO `OrderedItem` VALUES (75,1,23,'PICKUP',1,3,36,8);
INSERT INTO `OrderedItem` VALUES (76,5,37,'PICKUP',4,4,37,32);
INSERT INTO `OrderedItem` VALUES (77,5,37,'PICKUP',4,3,37,31);
INSERT INTO `OrderedItem` VALUES (78,7,28,'PICKUP',4,3,37,53);
INSERT INTO `OrderedItem` VALUES (79,7,28,'PICKUP',4,4,37,54);
INSERT INTO `OrderedItem` VALUES (80,3,5,'PICKUP',2,999999,37,12);
INSERT INTO `OrderedItem` VALUES (81,1,23,'PICKUP',1,3,37,8);
INSERT INTO `OrderedItem` VALUES (82,1,23,'PICKUP',1,10,37,10);
INSERT INTO `OrderedItem` VALUES (83,5,40,'PICKUP',1,1000006,37,50);
INSERT INTO `OrderedItem` VALUES (84,7,31,'PICKUP',1,1000006,37,60);
INSERT INTO `OrderedItem` VALUES (85,1,23,'PICKUP',1,3,38,8);
INSERT INTO `OrderedItem` VALUES (86,8,43,'PICKUP',1,9,39,64);
INSERT INTO `OrderedItem` VALUES (87,4,22,'PICKUP',1,9,39,20);
INSERT INTO `OrderedItem` VALUES (88,8,43,'PICKUP',1,9,40,64);
INSERT INTO `OrderedItem` VALUES (89,1,23,'PICKUP',1,2,41,9);
INSERT INTO `OrderedItem` VALUES (90,1,23,'PICKUP',1,3,41,8);
INSERT INTO `OrderedItem` VALUES (91,5,37,'PICKUP',4,2,41,30);
INSERT INTO `OrderedItem` VALUES (92,5,37,'PICKUP',4,3,41,31);
INSERT INTO `OrderedItem` VALUES (93,1,23,'PICKUP',1,4,42,7);
INSERT INTO `OrderedItem` VALUES (94,5,37,'PICKUP',4,4,42,32);
INSERT INTO `OrderedItem` VALUES (95,1,23,'PICKUP',1,4,43,7);
INSERT INTO `OrderedItem` VALUES (96,7,28,'PICKUP',4,2,43,52);
INSERT INTO `OrderedItem` VALUES (97,5,37,'PICKUP',4,2,43,30);
INSERT INTO `OrderedItem` VALUES (98,6,49,'PICKUP',1,7,44,34);
INSERT INTO `OrderedItem` VALUES (99,4,22,'PICKUP',1,6,45,17);
INSERT INTO `OrderedItem` VALUES (100,6,49,'PICKUP',1,7,45,34);
INSERT INTO `OrderedItem` VALUES (101,1,23,'PICKUP',1,4,46,7);
INSERT INTO `OrderedItem` VALUES (102,5,37,'PICKUP',4,4,46,32);
INSERT INTO `OrderedItem` VALUES (103,4,22,'PICKUP',1,7,47,18);
INSERT INTO `OrderedItem` VALUES (104,6,49,'PICKUP',1,8,47,35);
INSERT INTO `OrderedItem` VALUES (105,1,23,'PICKUP',1,4,48,7);
INSERT INTO `OrderedItem` VALUES (106,5,37,'PICKUP',4,2,48,30);
INSERT INTO `OrderedItem` VALUES (107,7,28,'PICKUP',4,2,48,52);
INSERT INTO `OrderedItem` VALUES (108,5,37,'PICKUP',4,3,49,31);
INSERT INTO `OrderedItem` VALUES (109,7,28,'PICKUP',4,3,49,53);
INSERT INTO `OrderedItem` VALUES (110,1,23,'PICKUP',1,8,50,3);
INSERT INTO `OrderedItem` VALUES (111,5,37,'PICKUP',4,3,50,31);
INSERT INTO `OrderedItem` VALUES (112,5,40,'PICKUP',1,8,50,47);
INSERT INTO `OrderedItem` VALUES (113,7,28,'PICKUP',4,2,50,52);
INSERT INTO `OrderedItem` VALUES (114,7,31,'PICKUP',1,7,50,56);
INSERT INTO `OrderedItem` VALUES (115,4,22,'PICKUP',1,7,50,18);
INSERT INTO `OrderedItem` VALUES (116,7,28,'PICKUP',4,4,51,54);
INSERT INTO `OrderedItem` VALUES (117,5,37,'PICKUP',4,4,51,32);
INSERT INTO `OrderedItem` VALUES (118,4,22,'PICKUP',4,3,51,15);
INSERT INTO `OrderedItem` VALUES (119,4,22,'PICKUP',4,4,51,16);
INSERT INTO `OrderedItem` VALUES (120,2,6,'PICKUP',1,999999,52,11);
INSERT INTO `OrderedItem` VALUES (121,5,37,'PICKUP',4,4,52,32);
INSERT INTO `OrderedItem` VALUES (122,4,22,'PICKUP',4,4,52,16);
INSERT INTO `OrderedItem` VALUES (123,5,40,'PICKUP',1,7,53,46);
INSERT INTO `OrderedItem` VALUES (124,1,23,'PICKUP',1,7,54,4);
INSERT INTO `OrderedItem` VALUES (125,1,23,'PICKUP',1,3,55,8);
INSERT INTO `OrderedItem` VALUES (126,2,6,'PICKUP',1,999999,55,11);
INSERT INTO `OrderedItem` VALUES (127,5,37,'PICKUP',4,3,55,31);
INSERT INTO `OrderedItem` VALUES (128,7,28,'PICKUP',4,3,55,53);
INSERT INTO `OrderedItem` VALUES (129,1,23,'PICKUP',1,4,56,7);
INSERT INTO `OrderedItem` VALUES (130,1,23,'PICKUP',1,3,57,8);
INSERT INTO `OrderedItem` VALUES (131,7,31,'PICKUP',1,8,58,57);
INSERT INTO `OrderedItem` VALUES (132,4,22,'PICKUP',1,7,58,18);
INSERT INTO `OrderedItem` VALUES (133,5,40,'PICKUP',1,8,58,47);
INSERT INTO `OrderedItem` VALUES (134,4,22,'PICKUP',4,2,59,14);
INSERT INTO `OrderedItem` VALUES (135,4,22,'PICKUP',4,3,59,15);
INSERT INTO `OrderedItem` VALUES (136,5,37,'PICKUP',4,2,59,30);
INSERT INTO `OrderedItem` VALUES (137,5,37,'PICKUP',4,3,59,31);
INSERT INTO `OrderedItem` VALUES (138,7,28,'PICKUP',4,2,59,52);
INSERT INTO `OrderedItem` VALUES (139,7,28,'PICKUP',4,3,59,53);
INSERT INTO `OrderedItem` VALUES (140,5,37,'PICKUP',4,4,60,32);
INSERT INTO `OrderedItem` VALUES (141,4,22,'PICKUP',4,3,61,15);
INSERT INTO `OrderedItem` VALUES (142,4,22,'PICKUP',3,1000001,61,24);
INSERT INTO `OrderedItem` VALUES (143,4,22,'PICKUP',4,4,61,16);
INSERT INTO `OrderedItem` VALUES (144,5,40,'PICKUP',1,6,61,45);
INSERT INTO `OrderedItem` VALUES (145,1,23,'PICKUP',1,7,62,4);
INSERT INTO `OrderedItem` VALUES (146,4,22,'PICKUP',1,7,62,18);
/*!40000 ALTER TABLE `OrderedItem` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Organization`
--

DROP TABLE IF EXISTS `Organization`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Organization` (
  `id` int NOT NULL AUTO_INCREMENT,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `isPersonal` tinyint(1) NOT NULL DEFAULT '1',
  `dLRGGliederungId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Organization_dLRGGliederungId_idx` (`dLRGGliederungId`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Organization`
--

LOCK TABLES `Organization` WRITE;
/*!40000 ALTER TABLE `Organization` DISABLE KEYS */;
INSERT INTO `Organization` VALUES (1,'2023-07-11 08:20:33.269','felix-gehring',1,1);
INSERT INTO `Organization` VALUES (2,'2023-07-11 08:22:36.679','DLRG Neuenkirchen/Wettringen',0,2);
INSERT INTO `Organization` VALUES (4,'2023-07-11 08:40:36.287','Felix Gehring',1,4);
INSERT INTO `Organization` VALUES (5,'2023-07-27 20:31:33.823','GLOBAL',0,5);
INSERT INTO `Organization` VALUES (7,'2023-08-01 10:07:30.580','Felix Gehring',1,7);
INSERT INTO `Organization` VALUES (8,'2023-08-02 09:03:16.459','lheschwester@gmx.de',1,8);
INSERT INTO `Organization` VALUES (10,'2023-08-02 12:20:37.423','DLRG NKW ',0,10);
INSERT INTO `Organization` VALUES (11,'2023-08-02 12:20:38.660','DLRG NKW ',0,11);
INSERT INTO `Organization` VALUES (12,'2023-08-13 19:06:27.083','dlrg@felix-gehring.de',1,12);
INSERT INTO `Organization` VALUES (13,'2023-09-11 10:39:40.825','Christiane Schinor',1,13);
INSERT INTO `Organization` VALUES (14,'2023-11-21 20:30:18.462','Katharina Gehring',1,14);
/*!40000 ALTER TABLE `Organization` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Performance`
--

DROP TABLE IF EXISTS `Performance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Performance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `measuredValue` int NOT NULL,
  `disciplineId` int NOT NULL,
  `dateTime` datetime(3) NOT NULL,
  `athleteId` int NOT NULL,
  `info` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Performance_athleteId_idx` (`athleteId`),
  KEY `Performance_disciplineId_idx` (`disciplineId`)
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Performance`
--

LOCK TABLES `Performance` WRITE;
/*!40000 ALTER TABLE `Performance` DISABLE KEYS */;
INSERT INTO `Performance` VALUES (8,3820,2,'2022-07-31 22:00:00.000',1,'','Wettringen');
INSERT INTO `Performance` VALUES (9,3530,2,'2022-08-31 22:00:00.000',1,'','Wettringen');
INSERT INTO `Performance` VALUES (10,3110,2,'2022-09-30 22:00:00.000',1,'','Wettringen');
INSERT INTO `Performance` VALUES (11,2903,2,'2022-10-31 23:00:00.000',1,'','Wettringen');
INSERT INTO `Performance` VALUES (12,2670,2,'2022-12-31 23:00:00.000',1,'','Wettringen');
INSERT INTO `Performance` VALUES (13,2660,2,'2023-01-31 23:00:00.000',1,'','Wettringen');
INSERT INTO `Performance` VALUES (14,2568,2,'2023-02-28 23:00:00.000',1,'','Wettringen');
INSERT INTO `Performance` VALUES (15,6230,2,'2022-07-31 22:00:00.000',2,'','Wettringen');
INSERT INTO `Performance` VALUES (16,4460,2,'2022-10-31 23:00:00.000',2,'','Wettringen');
INSERT INTO `Performance` VALUES (17,2920,2,'2023-01-31 23:00:00.000',2,'','Wettringen');
INSERT INTO `Performance` VALUES (18,3320,2,'2023-02-28 23:00:00.000',2,'','Wettringen');
INSERT INTO `Performance` VALUES (19,3291,2,'2023-04-30 22:00:00.000',2,'','Wettringen');
INSERT INTO `Performance` VALUES (20,2656,2,'2023-04-30 22:00:00.000',1,'','Wettringen');
INSERT INTO `Performance` VALUES (21,3830,2,'2022-07-31 22:00:00.000',9,'','Wettringen');
INSERT INTO `Performance` VALUES (22,3540,2,'2022-08-31 22:00:00.000',9,'','Wettringen');
INSERT INTO `Performance` VALUES (23,3170,2,'2022-09-30 22:00:00.000',9,'','Wettringen');
INSERT INTO `Performance` VALUES (24,3310,2,'2022-10-31 23:00:00.000',9,'','Wettringen');
INSERT INTO `Performance` VALUES (25,2700,2,'2023-01-31 23:00:00.000',9,'','Wettringen');
INSERT INTO `Performance` VALUES (26,2450,2,'2023-04-30 22:00:00.000',9,'','Wettringen');
INSERT INTO `Performance` VALUES (29,1909,2,'2023-09-11 13:32:21.560',12,'','Wettringen Hallenbad');
INSERT INTO `Performance` VALUES (30,5154,3,'2023-11-25 18:17:08.582',1,'Nachwuchswettkampf Turngau Münsterland','Stadtlohn');
INSERT INTO `Performance` VALUES (31,5416,3,'2023-09-09 22:00:00.000',1,'TV Jahn Rheine','Emsdetten');
/*!40000 ALTER TABLE `Performance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Phone`
--

DROP TABLE IF EXISTS `Phone`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Phone` (
  `id` int NOT NULL AUTO_INCREMENT,
  `number` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `athleteId` int DEFAULT NULL,
  `athleteContactId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `Phone_athleteId_idx` (`athleteId`),
  KEY `Phone_athleteContactId_idx` (`athleteContactId`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Phone`
--

LOCK TABLES `Phone` WRITE;
/*!40000 ALTER TABLE `Phone` DISABLE KEYS */;
INSERT INTO `Phone` VALUES (2,'+4917687041935',NULL,2);
INSERT INTO `Phone` VALUES (3,'025577152',NULL,NULL);
INSERT INTO `Phone` VALUES (6,'017680067017',NULL,1);
/*!40000 ALTER TABLE `Phone` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Plan`
--

DROP TABLE IF EXISTS `Plan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Plan` (
  `id` int NOT NULL AUTO_INCREMENT,
  `plan` text COLLATE utf8mb4_unicode_ci,
  `planMarkdown` text COLLATE utf8mb4_unicode_ci,
  `totalDistanceMeters` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Plan`
--

LOCK TABLES `Plan` WRITE;
/*!40000 ALTER TABLE `Plan` DISABLE KEYS */;
INSERT INTO `Plan` VALUES (2,'200m Einschwimmen',NULL,NULL);
/*!40000 ALTER TABLE `Plan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Recurring`
--

DROP TABLE IF EXISTS `Recurring`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Recurring` (
  `id` int NOT NULL AUTO_INCREMENT,
  `everyNumber` int NOT NULL DEFAULT '1',
  `every` enum('DAY','WEEK','MONTH') COLLATE utf8mb4_unicode_ci NOT NULL,
  `daysOfWeek` int NOT NULL,
  `monthlyRecurring` enum('DAY','WEEKDAY') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Recurring`
--

LOCK TABLES `Recurring` WRITE;
/*!40000 ALTER TABLE `Recurring` DISABLE KEYS */;
INSERT INTO `Recurring` VALUES (1,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (2,1,'WEEK',32,NULL);
INSERT INTO `Recurring` VALUES (3,2,'MONTH',32,NULL);
INSERT INTO `Recurring` VALUES (4,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (5,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (6,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (7,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (8,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (9,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (10,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (11,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (12,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (13,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (14,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (15,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (16,1,'WEEK',4,NULL);
INSERT INTO `Recurring` VALUES (17,1,'WEEK',4,NULL);
/*!40000 ALTER TABLE `Recurring` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `RssChannel`
--

DROP TABLE IF EXISTS `RssChannel`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `RssChannel` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `link` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lastBuildDate` datetime(3) DEFAULT NULL,
  `language` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imageUrl` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imageTitle` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imageLink` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imageWidth` int DEFAULT NULL,
  `imageHeight` int DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `RssChannel_link_key` (`link`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `RssChannel`
--

LOCK TABLES `RssChannel` WRITE;
/*!40000 ALTER TABLE `RssChannel` DISABLE KEYS */;
INSERT INTO `RssChannel` VALUES (1,'Wettkämpfe – Rettungssport.com','https://rettungssport.com','Rettungssport Datenbank und Wissen','2024-02-11 21:59:42.000','de-DE','https://rettungssport.com/wp-content/uploads/2020/04/cropped-Logo-Rettungssport.com-Bildmarke-32x32.png','Wettkämpfe – Rettungssport.com','https://rettungssport.com',32,32,'2023-07-13 13:02:37.249','2024-02-14 08:24:28.742');
/*!40000 ALTER TABLE `RssChannel` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `RssItem`
--

DROP TABLE IF EXISTS `RssItem`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `RssItem` (
  `id` int NOT NULL AUTO_INCREMENT,
  `guid` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `channelId` int NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `link` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `creator` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pubDate` datetime(3) DEFAULT NULL,
  `description` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `eventDate` timestamp NULL DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `RssItem_guid_key` (`guid`),
  KEY `RssItem_channelId_idx` (`channelId`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `RssItem`
--

LOCK TABLES `RssItem` WRITE;
/*!40000 ALTER TABLE `RssItem` DISABLE KEYS */;
INSERT INTO `RssItem` VALUES (1,'https://rettungssport.com/?post_type=wettkampf&p=11857',1,'14. Möllner Eulenspiegelschwimmen (Nachwuchswettkampf)','https://rettungssport.com/wettkampf/14-moellner-eulenspiegelschwimmen-nachwuchswettkampf/','admin','2023-06-29 00:26:40.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>23. September 2023 –&nbsp;23. September 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nMölln</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Schleswig-Holstein</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Mölln</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Mölln</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>siehe Ausschreibung</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>5</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Schwimmhalle Augustinum Mölln</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Sterleyer Straße, 23879 Mölln</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Sterleyer%20Stra%C3%9Fe%2023879%20M%C3%B6lln\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Schwimmhalle Augustinum Mölln</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Bambini</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>9. September 2023 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/06/14.MES_Ausschreibung.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> 14.MES_Ausschreibung.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n<div data-id=\"1e9b434\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldedateien</strong></p>\n</div>\n<div data-id=\"f70a361\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://rettungssport.com/wp-content/uploads/2023/06/MeldebogenMES2023.xlsx\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Ergebnis\"><img decoding=\"async\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\"> MeldebogenMES2023.xlsx</a><br></p></div>\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-09-22 22:00:00','2023-07-13 13:02:39.978','2023-10-24 19:56:13.963');
INSERT INTO `RssItem` VALUES (2,'https://rettungssport.com/?post_type=wettkampf&p=11792',1,'9. Holter Emspokal 2023','https://rettungssport.com/wettkampf/9-holter-emspokal-2023-2/','Juergen Wohlgemuth','2023-06-20 07:13:53.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>16. September 2023 –&nbsp;16. September 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nSchloß Holte-Stukenbrock</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Schloß Holte-Stukenbrock e.V.</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Schloß Holte-Stukenbrock e.V.</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>5</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Gartenhallenbad</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Am Hallenbad 1, 33658 Schloß Holte-Stukenbrock</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Am%20Hallenbad%201%2033658%20Schlo%C3%9F%20Holte-Stukenbrock\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Gartenhallenbad</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK, Bambini</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>9. September 2023 – 12:00 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/06/Ausschreibung_Emspokal_SHS_2023.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Ausschreibung_Emspokal_SHS_2023.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n<div data-id=\"1e9b434\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldedateien</strong></p>\n</div>\n<div data-id=\"f70a361\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://rettungssport.com/wp-content/uploads/2023/06/Meldebogen_Emspokal_SHS_2023.xlsx\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Ergebnis\"><img decoding=\"async\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\"> Meldebogen_Emspokal_SHS_2023.xlsx</a><br></p></div>\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-09-15 22:00:00','2023-07-13 13:02:42.249','2023-08-09 08:46:57.310');
INSERT INTO `RssItem` VALUES (3,'https://rettungssport.com/?post_type=wettkampf&p=11788',1,'Kinderschwimmfest','https://rettungssport.com/wettkampf/kinderschwimmfest/','Juergen Wohlgemuth','2023-06-19 11:06:29.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>26. August 2023 –&nbsp;27. August 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nLöhne</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Löhne</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Löhne</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freibad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>50m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>8</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Frei- und Hallenbad Löhne</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Albert-Schweitzer-Straße 10, 32584 Löhne</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Albert-Schweitzer-Stra%C3%9Fe%2010%2032584%20L%C3%B6hne\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Frei- und Hallenbad Löhne</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK, Bambini</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>18. August 2023 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://loehne.dlrg.de/kurse-und-sicherheit/anmeldung/kinderschwimmfest-in-loehne-201689-s/#seminarDetail\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/06/2023_Kinderschwimmfest_Ausschreibung.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> 2023_Kinderschwimmfest_Ausschreibung.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-08-25 22:00:00','2023-07-13 13:02:44.380','2023-08-09 08:46:57.507');
INSERT INTO `RssItem` VALUES (4,'https://rettungssport.com/?post_type=wettkampf&p=11747',1,'Danish & Nordic Surf Lifesaving Championships 2023','https://rettungssport.com/wettkampf/danish-nordic-surf-lifesaving-championships-2023/','Juergen Wohlgemuth','2023-06-12 07:49:36.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>2. September 2023 –&nbsp;3. September 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nHornbæk</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Dänemark</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>SvØm Danmark</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>SvØm Danmark</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>International</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freiwasser</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freiwasser</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hornbæk Strand</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hornbæk Strand, 3100 Hornbæk</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Hornb%C3%A6k%20Strand%203100%20Hornb%C3%A6k\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Hornbæk Strand</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK, Masters</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>1. August 2023 – 00:00 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://www.svoem.org/Aktuelt/Kalender/Aktivitet/?id=13903&amp;fbclid=IwAR20Bl4Z4vc2h4Yvz693rPw4DCQ3tnT51sqNLFfOsCL7UIseN1xgcumasZ0\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/06/DanskeogNordiskemesterskaberiHavlivredning2023final.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> DanskeogNordiskemesterskaberiHavlivredning2023final.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-09-01 22:00:00','2023-07-13 13:02:46.529','2023-08-09 08:46:56.776');
INSERT INTO `RssItem` VALUES (5,'https://rettungssport.com/?post_type=wettkampf&p=11734',1,'3. KiXXX Cup','https://rettungssport.com/wettkampf/3-kixxx-cup/','Juergen Wohlgemuth','2023-06-11 16:23:12.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>22. Juli 2023 –&nbsp;23. Juli 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nWaldmohr</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Rheinland-Pfalz</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Kusel</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Kusel KiXXX</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>International</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freiwasser &amp; Pool</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>50m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>5</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Warmfreibad Waldmohr</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Badstraße 12, 66914 Waldmohr</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Badstra%C3%9Fe%2012%2066914%20Waldmohr\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Warmfreibad Waldmohr</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>10. Juli 2023 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/06/2023-06-09-Ausschreibung-KiXXX-Cup-2023.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> 2023-06-09-Ausschreibung-KiXXX-Cup-2023.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n<div data-id=\"1e9b434\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldedateien</strong></p>\n</div>\n<div data-id=\"f70a361\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://rettungssport.com/wp-content/uploads/2023/06/Registration_form_KiXXX_Cup_2023_club_name.xlsx\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Ergebnis\"><img decoding=\"async\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\"> Registration_form_KiXXX_Cup_2023_club_name.xlsx</a><br></p></div>\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n<div data-id=\"b66c671\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bemerkungen</strong></p>\n</div>\n<div data-id=\"bbfb965\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Internationales Format an 2 Tagen:<br>\n– A- und B-Finals im Einzel und Leinenwurf<br>\n– Neue Disziplinen: 100m Manikin Lifesaver Medley &amp; 4 x 50 m Rescue Tow Relay<br>\n– Beach Flags und 4 x 15 m Beach Sprint</p>\n<p>Übernachtungsvorschläge findet ihr in der Ausschreibung.<br>\nMeldungen müssen bei 10. Juli geschickt werden an: andreas.kauf@kusel.dlrg.de</p>\n</div>\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-07-21 22:00:00','2023-07-13 13:02:48.498','2023-08-09 08:46:56.689');
INSERT INTO `RssItem` VALUES (6,'https://rettungssport.com/?post_type=wettkampf&p=11708',1,'27. Freundschaftswettkampf','https://rettungssport.com/wettkampf/27-freundschaftswettkampf/','Juergen Wohlgemuth','2023-06-06 09:55:20.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25. August 2023 –&nbsp;27. August 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nHolzwickede</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Holzwickede</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG „Orca“ Holzwickede</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freibad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>50m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>8</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freibad Schöne Flöte</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Steinbruchstraße 38, 59439 Holzwickede</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Steinbruchstra%C3%9Fe%2038%2059439%20Holzwickede\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Freibad Schöne Flöte</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK, Masters, Bambini</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>4. August 2023 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://holzwickede.dlrg.de/\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/06/Holzwickede2023_Ausschreibung.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Holzwickede2023_Ausschreibung.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n<div data-id=\"b66c671\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bemerkungen</strong></p>\n</div>\n<div data-id=\"bbfb965\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Anmeldungen über die Webseite</p>\n</div>\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-08-24 22:00:00','2023-07-13 13:02:50.452','2023-07-13 13:08:53.624');
INSERT INTO `RssItem` VALUES (7,'https://rettungssport.com/?post_type=wettkampf&p=11569',1,'Landesjugendspiele im Rettungsschwimmen','https://rettungssport.com/wettkampf/landesjugendspiele-im-rettungsschwimmen/','Juergen Wohlgemuth','2023-05-23 20:36:35.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\" data-widget_type=\"text-editor.default\">\n<p>3. Juni 2023 –&nbsp;4. Juni 2023</p>\n</div>\n\n\n\n<div data-id=\"48947c9\" data-element_type=\"section\" data-widget_type=\"text-editor.default\">\n<p>DLRG Landesverband Sachsen-Anhalt e.V.</p>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\" data-widget_type=\"text-editor.default\">\n<p>Landessportbund Sachsen-Anhalt e.V.</p>\n</div>\n\n\n\n\n\n<div data-id=\"668cf88\" data-element_type=\"section\" data-widget_type=\"text-editor.default\">\n<p>Schwimmhalle Große Diesdorfer Straße + Barleber See</p>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\" data-widget_type=\"text-editor.default\">\n<p>Große Diesdorfer Straße 104 a, 39110 Magdeburg</p>\n</div>\n\n\n\n\n\n\n<div data-id=\"9325ea7\" data-element_type=\"section\" data-widget_type=\"text-editor.default\">\n<p>In diesem Jahr wird der Wettkampf in zwei Wettkampfblöcken absolviert:</p>\n<p>    Freigewässerwettbewerbe am Samstag, 03.06.2023 von 10:00 Uhr bis 16:00 Uhr (Strandbad Barleber See)<br>\n    Schwimmhallenwettbewerbe am Sonntag, 04.06.2023 von 08:30 Uhr bis 15:30 Uhr (Schwimmhalle Große Diesdorfer Straße)</p>\n<p>Startberechtigt sind Sportler*innen aller DLRG-Gliederungen (Jahrgang 2006 und jünger).<br>\nEine Übernachtung von Samstag zu Sonntag in Magdeburg ist möglich. Diese wird in einer Magdeburger Schule angeboten.<br>\nZudem wird am Samstagabend durch den Landessportbund Sachsen-Anhalt eine Abendveranstaltung (sportartenübergreifend) angeboten.<br>\nWeiterhin wird die Versorgung sowie ein Bus-Shuttle-Service zwischen der Schule und den Wettkampfstätten durch den Landessportbund Sachsen-Anhalt angeboten.<br>\nDie Serviceangebote sind im Preis enthalten.</p>\n</div>\n\n\n\n</div></div>','2023-06-03 08:00:00','2023-07-13 13:02:52.720','2023-08-09 08:46:56.083');
INSERT INTO `RssItem` VALUES (8,'https://rettungssport.com/?post_type=wettkampf&p=11539',1,'2. Kinderfreundschaftswettkampf','https://rettungssport.com/wettkampf/2-kinderfreundschaftswettkampf/','admin','2023-05-22 13:36:41.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>11. Juni 2023 –&nbsp;11. Juni 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nKamen</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Bergkamen</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Bergkamen</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>siehe Ausschreibung</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>4</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad Kamen – Methler</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Germaniastr. 45, 59174 Kamen</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Germaniastr.%2045%2059174%20Kamen\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Hallenbad Kamen – Methler</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Bambini</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>3. Juni 2023 – 22:00 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/05/Einladung-zum-Kinderfreundschaftswettkampf-Juni-2023.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Einladung-zum-Kinderfreundschaftswettkampf-Juni-2023.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n<div data-id=\"1e9b434\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldedateien</strong></p>\n</div>\n<div data-id=\"f70a361\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://rettungssport.com/wp-content/uploads/2023/05/Meldedatei-Kinderfreundschaftswettkampf-2023_blanco.xlsx\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Ergebnis\"><img decoding=\"async\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\"> Meldedatei-Kinderfreundschaftswettkampf-2023_blanco.xlsx</a><br></p></div>\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-06-10 22:00:00','2023-07-13 13:02:54.825','2023-08-09 08:46:56.886');
INSERT INTO `RssItem` VALUES (9,'https://rettungssport.com/?post_type=wettkampf&p=11516',1,'2. Nienburger Speedlifesaving Event','https://rettungssport.com/wettkampf/2-nienburger-speedlifesaving-event/','Juergen Wohlgemuth','2023-05-15 22:04:48.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>17. Juni 2023 –&nbsp;17. Juni 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nSteyerberg</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Niedersachsen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Jugend Nienburg</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Ortsgruppe Nienburg/Weser e.V.</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freibad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>5</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Waldbad Steyerberg</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Sportallee 8, 31595 Steyerberg</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Sportallee%208%2031595%20Steyerberg\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Waldbad Steyerberg</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK, Masters, Bambini</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>10. Juni 2023 – 20:00 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/05/Ausschreibung-2-Nienburger-Speedlifesaving.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Ausschreibung-2-Nienburger-Speedlifesaving.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-06-16 22:00:00','2023-07-13 13:02:56.872','2023-08-09 08:46:56.758');
INSERT INTO `RssItem` VALUES (10,'https://rettungssport.com/?post_type=wettkampf&p=11514',1,'Lifesaving Garmin Rescue Heroes','https://rettungssport.com/wettkampf/lifesaving-garmin-rescue-heroes/','Juergen Wohlgemuth','2023-05-15 21:53:44.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>5. August 2023 –&nbsp;6. August 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nDębki</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Polen</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Grupa Operacyjna Ratownictwa Wodnego</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Association of Water Rescue Operational Group and Water Rescue Sp. z o.o.</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>International</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freiwasser</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freiwasser</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Dębki beach</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Wejście 19 Dębki, 000 Dębki</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Wej%C5%9Bcie%2019%20D%C4%99bki%20000%20D%C4%99bki\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Dębki beach</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>1. Juli 2023 – 00:00 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://rescueheroes.pl/\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/05/Garmin_Rescue_Heroes_Polen-ausschr.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Garmin_Rescue_Heroes_Polen-ausschr.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-08-04 22:00:00','2023-07-13 13:02:58.921','2023-07-13 13:08:54.744');
INSERT INTO `RssItem` VALUES (11,'https://rettungssport.com/?post_type=wettkampf&p=12006',1,'43. internationaler Rettungsvergleichswettkampf Kreuzberg','https://rettungssport.com/wettkampf/43-internationaler-rettungsvergleichswettkampf-kreuzberg/','Juergen Wohlgemuth','2023-07-24 14:42:55.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>8. September 2023 –&nbsp;10. September 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nBerlin</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Berlin</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Bezirk Friedrichshain-Kreuzberg</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Bezirk Friedrichshain-Kreuzberg</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>siehe Ausschreibung</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>50m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>10</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Schwimmhalle Finckensteinallee</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Finckensteinallee 73, 12205 Berlin</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Finckensteinallee%2073%2012205%20Berlin\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Schwimmhalle Finckensteinallee</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>26. August 2023 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://dlrg.net/Seminar?page=anmeldung&amp;edvnummer=0302000&amp;action=detail&amp;id=197353\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/07/Kreuzberger_Wettkampf_2023_Ausschreibung.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Kreuzberger_Wettkampf_2023_Ausschreibung.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-09-07 22:00:00','2023-07-27 20:26:39.159','2023-10-24 19:56:14.028');
INSERT INTO `RssItem` VALUES (12,'https://rettungssport.com/?post_type=wettkampf&p=12079',1,'Rolandpokal 2023','https://rettungssport.com/wettkampf/rolandpokal-2023/','admin','2023-08-07 20:58:52.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>3. November 2023 –&nbsp;5. November 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nWedel</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Schleswig-Holstein</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Wedel e.V.</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Wedel e.V.</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>International</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>5</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Badebucht Wedel</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Am Freibad 1, 22880 Wedel</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Am%20Freibad%201%2022880%20Wedel\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Badebucht Wedel</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>13. Oktober 2023 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://wedel.dlrg.de/jugend/rolandpokal/\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/08/Ausschreibung-Rolandpokal-Wedel-2023.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Ausschreibung-Rolandpokal-Wedel-2023.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n<div data-id=\"1e9b434\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldedateien</strong></p>\n</div>\n<div data-id=\"f70a361\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://rettungssport.com/wp-content/uploads/2023/08/Rolandpokal2023_Anmeldung-inkl.-Anleitung.xlsx\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Ergebnis\"><img decoding=\"async\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\"> Rolandpokal2023_Anmeldung-inkl.-Anleitung.xlsx</a><br></p></div>\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-11-02 22:00:00','2023-08-09 08:46:56.354','2023-10-24 19:56:14.097');
INSERT INTO `RssItem` VALUES (13,'https://rettungssport.com/?post_type=wettkampf&p=12396',1,'2. Fit for Future 2023','https://rettungssport.com/wettkampf/2-fit-for-future-2023/','Juergen Wohlgemuth','2023-10-03 16:07:13.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>9. Dezember 2023 –&nbsp;9. Dezember 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nEnnigerloh</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Ennigerloh</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Ennigerloh</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>4</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Olympiabad</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Berliner Str. 35-37, 59320 Ennigerloh</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Berliner%20Str.%2035-37%2059320%20Ennigerloh\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Olympiabad</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK, Bambini</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>1. Dezember 2023 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/10/FitforFuture_2023_Ausschreibung.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> FitforFuture_2023_Ausschreibung.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-12-08 22:00:00','2023-10-24 19:56:13.941','2023-10-24 19:56:13.941');
INSERT INTO `RssItem` VALUES (14,'https://rettungssport.com/?post_type=wettkampf&p=12182',1,'36. Wellenwettkampf','https://rettungssport.com/wettkampf/36-wellenwettkampf/','Juergen Wohlgemuth','2023-08-30 08:38:27.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>18. November 2023 –&nbsp;18. November 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nBad Nauheim</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hessen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Dorheim</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Dorheim</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>50m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>8</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Usa Wellenbad</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>In der Au 2, 61231 Bad Nauheim</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=In%20der%20Au%202%2061231%20Bad%20Nauheim\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Usa Wellenbad</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>14. November 2023 – 22:00 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://dorheim.dlrg.de/mitmachen/wellenwettkampf/\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/08/2023-0013_36.-Wellenwettkampf_Ausschreibung.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> 2023-0013_36.-Wellenwettkampf_Ausschreibung.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n<div data-id=\"b66c671\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bemerkungen</strong></p>\n</div>\n<div data-id=\"bbfb965\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Die DLRG Ortsgruppe Dorheim veranstaltet jedes Jahr den Wellenwettkampf im Usa-Wellenbad Bad Nauheim. Der deutschlandweit einmalige Wettkampf in den Wellen, bietet den Schwimmern ab der Altersklasse 13/14 die Möglichkeit, sich in den Freigewässerdisziplinen auch an kalten Tagen zu messen.</p>\n</div>\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-11-17 22:00:00','2023-10-24 19:56:13.979','2023-10-24 19:56:13.979');
INSERT INTO `RssItem` VALUES (15,'https://rettungssport.com/?post_type=wettkampf&p=12269',1,'38. Wendelinuscup 2023','https://rettungssport.com/wettkampf/38-wendelinuscup-2023/','Juergen Wohlgemuth','2023-09-13 12:18:44.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25. November 2023 –&nbsp;25. November 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nSt. Wendel</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Saar</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG St. Wendel e.V.</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG St. Wendel e.V.</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>5</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Wendelinusbad St. Wendel</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Welvertstraße 1, 66606 St. Wendel</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Welvertstra%C3%9Fe%201%2066606%20St.%20Wendel\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Wendelinusbad St. Wendel</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>12. November 2023 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://wendelinuscup.de/\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/09/Wendelinuscup_2023_Ausschreibung_neu.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Wendelinuscup_2023_Ausschreibung_neu.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-11-24 22:00:00','2023-10-24 19:56:14.020','2023-10-24 19:56:14.020');
INSERT INTO `RssItem` VALUES (16,'https://rettungssport.com/?post_type=wettkampf&p=12444',1,'48. Schokoladenwettkampf','https://rettungssport.com/wettkampf/48-schokoladenwettkampf-2/','Juergen Wohlgemuth','2023-10-11 10:12:30.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>4. November 2023 –&nbsp;4. November 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nVerl</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Verl</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Verl</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>16,67m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>3</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Kleinschwimmhalle Verl</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Kühlmannweg 20, 33415 Verl</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=K%C3%BChlmannweg%2020%2033415%20Verl\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Kleinschwimmhalle Verl</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK, Bambini</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>31. Oktober 2023 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/10/Verl_Schokoladenwettkampf_Ausschreibung.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Verl_Schokoladenwettkampf_Ausschreibung.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n<div data-id=\"1e9b434\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldedateien</strong></p>\n</div>\n<div data-id=\"f70a361\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://rettungssport.com/wp-content/uploads/2023/10/Verl_Schokoladenwettkampf_Meldedatei.xlsx\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Ergebnis\"><img decoding=\"async\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\"> Verl_Schokoladenwettkampf_Meldedatei.xlsx</a><br></p></div>\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-11-03 22:00:00','2023-10-24 19:56:14.090','2023-10-24 19:56:14.090');
INSERT INTO `RssItem` VALUES (17,'https://rettungssport.com/?post_type=wettkampf&p=12351',1,'13. Offene Seniorenmeisterschaften','https://rettungssport.com/wettkampf/13-offene-seniorenmeisterschaften/','Juergen Wohlgemuth','2023-09-25 22:06:03.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>18. November 2023 –&nbsp;18. November 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nNottuln</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Nottuln</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Nottuln</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>3</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad Nottuln</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Rudolf-Harbig-Straße 18a, 48301 Nottuln</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Rudolf-Harbig-Stra%C3%9Fe%2018a%2048301%20Nottuln\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Hallenbad Nottuln</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Masters</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>13. November 2023 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://nottuln.dlrg.de/ueber-uns/mitgliedschaft/veranstaltungen-wettkaempfe/13-offene-seniorenmeisterschaften-in-nottuln-214853-s/#seminarDetail\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/09/2023_13.-Offene-Seniorenmeisterschaften-in-Nottuln_Ausschreibung.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> 2023_13.-Offene-Seniorenmeisterschaften-in-Nottuln_Ausschreibung.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n<div data-id=\"1e9b434\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldedateien</strong></p>\n</div>\n<div data-id=\"f70a361\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://rettungssport.com/wp-content/uploads/2023/09/2023_13.-Offene-Seniorenmeisterschaften-in-Nottuln_Einverstaendniserklaerung.pdf\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Ergebnis\"><img decoding=\"async\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\"> 2023_13.-Offene-Seniorenmeisterschaften-in-Nottuln_Einverstaendniserklaerung.pdf</a><br></p></div>\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-11-17 22:00:00','2023-10-24 19:56:14.125','2023-10-24 19:56:14.125');
INSERT INTO `RssItem` VALUES (18,'https://rettungssport.com/?post_type=wettkampf&p=12432',1,'3. IPOM','https://rettungssport.com/wettkampf/3-ipom/','Juergen Wohlgemuth','2023-10-09 09:00:14.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>11. November 2023 –&nbsp;12. November 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nAntwerpen</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Belgien</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Flemish Lifesaving Federation</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Polderse Reddingsclub</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>International</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>50m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>8</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Automatisch</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Olympic Swimming Centre Wezenberg</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Desguinlei 17/19, 2018 Antwerpen</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Desguinlei%2017/19%202018%20Antwerpen\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Olympic Swimming Centre Wezenberg</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>31. Oktober 2023 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://redfed.be/Redfed/Sport/IPoM/inscription\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/10/IPOM_2023-Invitation.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> IPOM_2023-Invitation.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-11-10 22:00:00','2023-10-24 19:56:14.336','2023-10-24 19:56:14.336');
INSERT INTO `RssItem` VALUES (19,'https://rettungssport.com/?post_type=wettkampf&p=12495',1,'24-Stunden Schwimmen','https://rettungssport.com/wettkampf/24-stunden-schwimmen/','Juergen Wohlgemuth','2023-10-20 12:55:42.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>11. November 2023 –&nbsp;12. November 2023</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nBüren</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Büren</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Büren</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>4</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Städtisches Hallenbad</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Kleffnerstr. 8, 33142 Büren</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Kleffnerstr.%208%2033142%20B%C3%BCren\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Städtisches Hallenbad</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>11. November 2023 – 15:00 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2023/10/24-Std-Schwimmen_2023_Bueren_Ausschreibung.pdf\" target=\"_blank\" rel=\"noopener\"><img src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> 24-Std-Schwimmen_2023_Bueren_Ausschreibung.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2023-11-10 22:00:00','2023-10-24 19:56:15.338','2023-10-24 19:56:15.338');
INSERT INTO `RssItem` VALUES (20,'https://rettungssport.com/?post_type=wettkampf&p=13267',1,'LV-Meisterschaft Pool – Rheinland-Pfalz 2024','https://rettungssport.com/wettkampf/lv-meisterschaft-pool-rheinland-pfalz-2024/','Juergen Wohlgemuth','2024-01-29 21:29:44.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>4. Mai 2024 –&nbsp;5. Mai 2024</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nBad Kreuznach</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Rheinland-Pfalz</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Landesjugend Rheinland-Pfalz e.V.</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Landesjugend Rheinland-Pfalz e.V.</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>6</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Salinenbad</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Saline Theodorshalle 17, 55543 Bad Kreuznach</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Saline%20Theodorshalle%2017%2055543%20Bad%20Kreuznach\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Salinenbad</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>1. April 2024 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2024/01/LV-Meisterschaft_Pool_2024_Rheinland-Pfalz.pdf\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> LV-Meisterschaft_Pool_2024_Rheinland-Pfalz.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2024-05-03 22:00:00','2024-02-14 08:24:32.894','2024-02-14 08:24:32.894');
INSERT INTO `RssItem` VALUES (21,'https://rettungssport.com/?post_type=wettkampf&p=13224',1,'LV-Meisterschaften Pool – Niedersachsen','https://rettungssport.com/wettkampf/landesmeisterschaften-niedersachsen/','admin','2024-01-27 07:29:32.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>21. März 2024 –&nbsp;24. März 2024</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nSalzgitter</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Niedersachsen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG-Jugend Niedersachsen</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG LV Niedersachsen</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>6</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Stadtbad Salzgitter-Lebenstedt</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Zum Salzgittersee 25, 38226 Salzgitter</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Zum%20Salzgittersee%2025%2038226%20Salzgitter\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Stadtbad Salzgitter-Lebenstedt</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK, Masters</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>27. Februar 2024 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://niedersachsen.dlrg-jugend.de/veranstaltungen/landes/landesmeisterschaften/\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2024/01/2024-Ausschreibung-Landesmeisterschaften-V2-Salzgitter.pdf\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> 2024-Ausschreibung-Landesmeisterschaften-V2-Salzgitter.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2024-03-20 22:00:00','2024-02-14 08:24:32.949','2024-02-14 08:24:32.949');
INSERT INTO `RssItem` VALUES (22,'https://rettungssport.com/?post_type=wettkampf&p=13249',1,'LV-Meisterschaft Pool – Nordrhein 2024','https://rettungssport.com/wettkampf/lv-meisterschaft-pool-nordrhein-2024/','Juergen Wohlgemuth','2024-01-29 20:40:46.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>8. Juni 2024 –&nbsp;9. Juni 2024</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nN.N.</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Nordrhein</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG LV Nordrhein</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG LV Nordrhein</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>6</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>N.N.</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>N.N., 00000 N.N.</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=N.N.%2000000%20N.N.\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;N.N.</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>30. April 2024 – 00:00 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2021/01/Ankuendigung_fuer_einen_Wettkampf-3.pdf\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Ankuendigung_fuer_einen_Wettkampf-3.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2024-06-07 22:00:00','2024-02-14 08:24:32.963','2024-02-14 08:24:32.963');
INSERT INTO `RssItem` VALUES (23,'https://rettungssport.com/?post_type=wettkampf&p=13163',1,'26. 24-Stunden-Schwimmen Ergste 2024','https://rettungssport.com/wettkampf/26-24-stunden-schwimmen-ergste-2024/','Juergen Wohlgemuth','2024-01-19 14:40:03.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>29. Juni 2024 –&nbsp;30. Juni 2024</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nSchwerte</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Ortsgruppe Ergste-Villigst-Hennen e.V.</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Ortsgruppe Ergste-Villigst-Hennen e.V.</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>siehe Ausschreibung</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freibad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>50m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>6</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Elsebad</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Am Winkelstück 113, 58239 Schwerte</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Am%20Winkelst%C3%BCck%20113%2058239%20Schwerte\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Elsebad</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>21. Juni 2024 – 00:00 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://ergste-villigst-hennen.dlrg.de/24h-schwimmen/\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2024/01/Ausschreibung-24-Stunden-Schwimmen-2024-Ergste.pdf\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Ausschreibung-24-Stunden-Schwimmen-2024-Ergste.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2024-06-28 22:00:00','2024-02-14 08:24:32.999','2024-02-14 08:24:32.999');
INSERT INTO `RssItem` VALUES (24,'https://rettungssport.com/?post_type=wettkampf&p=13247',1,'LV-Meisterschaft Pool – Westfalen 2024','https://rettungssport.com/wettkampf/lv-meisterschaft-pool-westfalen-2024/','Juergen Wohlgemuth','2024-01-29 20:36:46.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>4. Mai 2024 –&nbsp;5. Mai 2024</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nPaderborn</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG LV Westfalen</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG LV Westfalen</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>50m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>8</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Schwimmoper</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Schützenweg 1B, 33102 Paderborn</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Sch%C3%BCtzenweg%201B%2033102%20Paderborn\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Schwimmoper</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>31. März 2024 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://westfalen.dlrg.de/fuer-mitglieder/fachbereiche/rettungssport/landes-deutsche-meisterschaften/\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2024/01/RS-WE-2024-01-Save-the-Date-zur-Landesmeisterschaft-Pool-2024.pdf\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> RS-WE-2024-01-Save-the-Date-zur-Landesmeisterschaft-Pool-2024.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2024-05-03 22:00:00','2024-02-14 08:24:33.013','2024-02-14 08:24:33.013');
INSERT INTO `RssItem` VALUES (25,'https://rettungssport.com/?post_type=wettkampf&p=13311',1,'42. Hattinger Freundschaftswettkampf','https://rettungssport.com/wettkampf/42-hattinger-freundschaftswettkampf/','Juergen Wohlgemuth','2024-02-05 23:21:07.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>27. April 2024 –&nbsp;28. April 2024</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nHattingen</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hattingen/Blankenstein e. V. – Jugend</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hattingen/Blankenstein e. V. – Jugend</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>siehe Ausschreibung</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>5</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad Holthausen</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Lindstockstraße 2, 45527 Hattingen</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Lindstockstra%C3%9Fe%202%2045527%20Hattingen\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Hallenbad Holthausen</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>15. April 2024 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2024/02/Hattingen-Blankenstein_FWK_2024_Ausschreibung.pdf\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Hattingen-Blankenstein_FWK_2024_Ausschreibung.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2024-04-26 22:00:00','2024-02-14 08:24:33.018','2024-02-14 08:24:33.018');
INSERT INTO `RssItem` VALUES (26,'https://rettungssport.com/?post_type=wettkampf&p=13353',1,'34. 24-Stunden-Schwimmen Burgsteinfurt 2024','https://rettungssport.com/wettkampf/34-24-stunden-schwimmen-burgsteinfurt-2024/','Juergen Wohlgemuth','2024-02-11 21:59:42.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>29. Juni 2024 –&nbsp;30. Juni 2024</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nSteinfurt</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Westfalen</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Burgsteinfurt e.V.</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Burgsteinfurt e.V.</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>siehe Ausschreibung</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freibad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>50m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>6</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freibad „Bagno Mare“</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Tecklenburger Str. 48a, 48565 Steinfurt</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Tecklenburger%20Str.%2048a%2048565%20Steinfurt\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Freibad „Bagno Mare“</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>5. Juni 2024 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2024/02/24h-Schwimmen_DLRG_Burgsteinfurt_Ausschreibung_2024.pdf\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> 24h-Schwimmen_DLRG_Burgsteinfurt_Ausschreibung_2024.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n<div data-id=\"1e9b434\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldedateien</strong></p>\n</div>\n<div data-id=\"f70a361\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://rettungssport.com/wp-content/uploads/2024/02/24h-Schwimmen_DLRG_Burgsteinfurt_2024.pdf\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Ergebnis\"><img decoding=\"async\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\"> 24h-Schwimmen_DLRG_Burgsteinfurt_2024.pdf</a><br></p></div>\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2024-06-28 22:00:00','2024-02-14 08:24:33.409','2024-02-14 08:24:33.409');
INSERT INTO `RssItem` VALUES (27,'https://rettungssport.com/?post_type=wettkampf&p=13120',1,'Offene Mehrkampfmeisterschaften der Kreise Steinburg und Segeberg','https://rettungssport.com/wettkampf/offene-mehrrkampfmeisterschaften-im-rettungsschwimmen-der-kreise-steinburg-und-segeberg/','Juergen Wohlgemuth','2024-01-15 12:07:58.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>16. März 2024 –&nbsp;16. März 2024</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nItzehoe</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Schleswig-Holstein</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Jugend Kreis Steinburg</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Jugend Kreis Steinburg</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>National</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>50m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>8</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Schwimmzentrum Itzehoe</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Klosterbrunnen 6, 25524 Itzehoe</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Klosterbrunnen%206%2025524%20Itzehoe\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Schwimmzentrum Itzehoe</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>3. März 2024 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2024/01/20240316_Ausschreibung-KMM-_ST_SE_2024.pdf\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> 20240316_Ausschreibung-KMM-_ST_SE_2024.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n<div data-id=\"1e9b434\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldedateien</strong></p>\n</div>\n<div data-id=\"f70a361\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://rettungssport.com/wp-content/uploads/2024/01/20240316-Meldung-Kreismeisterschaften-IZ_VEREIN_neu-2024.xlsx\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Ergebnis\"><img decoding=\"async\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_insert_drive_file_black_24dp.png\"> 20240316-Meldung-Kreismeisterschaften-IZ_VEREIN_neu-2024.xlsx</a><br></p></div>\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2024-03-15 22:00:00','2024-02-14 08:24:33.529','2024-02-14 08:24:33.529');
INSERT INTO `RssItem` VALUES (28,'https://rettungssport.com/?post_type=wettkampf&p=13135',1,'46. Badische Meisterschaften (LV-Meisterschaften)','https://rettungssport.com/wettkampf/46-badische-meisterschaften-lv-meisterschaften/','Juergen Wohlgemuth','2024-01-17 10:14:43.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>14. Juni 2024 –&nbsp;16. Juni 2024</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nSinsheim</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Baden</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG OG Sinsheim e. V.</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG-Jugend Baden</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>siehe Ausschreibung</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freibad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>6</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Freibad Sinsheim</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Schwimmbadweg 6, 74889 Sinsheim</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Schwimmbadweg%206%2074889%20Sinsheim\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Freibad Sinsheim</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>13. April 2024 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://baden.dlrg-jugend.de/veranstaltungen/badische-meisterschaften/\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2024/01/20240615-Ausschreibung-LMS-Baden-2024.pdf\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> 20240615-Ausschreibung-LMS-Baden-2024.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n<div data-id=\"b66c671\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bemerkungen</strong></p>\n</div>\n<div data-id=\"bbfb965\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>– Ausschreibung folgt noch<br>\n– Meldeschluss steht noch nicht fest<br>\n– wir werden wieder – wie letztes Jahr auch – eine begrenzte Anzahl an Startplätzen für Gliederungen aus anderen Landesverbänden bereitstellen.</p>\n</div>\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2024-06-13 22:00:00','2024-02-14 08:24:33.619','2024-02-14 08:24:33.619');
INSERT INTO `RssItem` VALUES (29,'https://rettungssport.com/?post_type=wettkampf&p=13264',1,'Rolandpokal 2024','https://rettungssport.com/wettkampf/rolandpokal-2024/','Juergen Wohlgemuth','2024-01-29 21:24:36.000','','<div id=\"readability-page-1\" class=\"page\"><div data-id=\"626d0ea\" data-element_type=\"column\">\n\n<div data-id=\"ff4d147\" data-element_type=\"section\">\n<div data-id=\"61eb6a8\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Datum</strong></p>\n</div>\n<div data-id=\"b6936c5\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>8. November 2024 –&nbsp;10. November 2024</p>\n</div>\n</div>\n<div data-id=\"016d84a\" data-element_type=\"section\">\n<div data-id=\"91b171a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Stadt</strong></p>\n</div>\n<div data-id=\"d6ad971\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>\nWedel</p>\n</div>\n</div>\n<div data-id=\"071bd39\" data-element_type=\"section\">\n<div data-id=\"e86156b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Landesverband</strong></p>\n</div>\n<div data-id=\"c04081f\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Schleswig-Holstein</p>\n</div>\n</div>\n<div data-id=\"7e96704\" data-element_type=\"section\">\n<div data-id=\"771ac9d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Land</strong></p>\n</div>\n<div data-id=\"696970d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Deutschland</p>\n</div>\n</div>\n<div data-id=\"48947c9\" data-element_type=\"section\">\n<div data-id=\"3ef0086\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausrichter</strong></p>\n</div>\n<div data-id=\"0e5b2ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Wedel e.V.</p>\n</div>\n</div>\n<div data-id=\"fb665d4\" data-element_type=\"section\">\n<div data-id=\"0bd474d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstalter</strong></p>\n</div>\n<div data-id=\"ae4778a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>DLRG Wedel e.V.</p>\n</div>\n</div>\n<div data-id=\"06acda0\" data-element_type=\"section\">\n<div data-id=\"959bfd7\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Teilnehmer</strong></p>\n</div>\n<div data-id=\"b6d133b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>International</p>\n</div>\n</div>\n<div data-id=\"48eb50c\" data-element_type=\"section\">\n<div data-id=\"5d19461\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungstyp</strong></p>\n</div>\n<div data-id=\"116b85d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Hallenbad</p>\n</div>\n</div>\n<div data-id=\"02bb031\" data-element_type=\"section\">\n<div data-id=\"6cc3ebd\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnlänge</strong></p>\n</div>\n<div data-id=\"ecd3672\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>25m</p>\n</div>\n</div>\n<div data-id=\"ee05ccd\" data-element_type=\"section\">\n<div data-id=\"a4aa49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Bahnanzahl</strong></p>\n</div>\n<div data-id=\"bf64a46\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>5</p>\n</div>\n</div>\n<div data-id=\"6290f9b\" data-element_type=\"section\">\n<div data-id=\"27a17e1\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Zeitnahme</strong></p>\n</div>\n<div data-id=\"446ac2b\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Handzeitnahme</p>\n</div>\n</div>\n<div data-id=\"668cf88\" data-element_type=\"section\">\n<div data-id=\"3fe946d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Veranstaltungsort</strong></p>\n</div>\n<div data-id=\"9266543\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Badebucht Wedel</p>\n</div>\n</div>\n<div data-id=\"e48269f\" data-element_type=\"section\">\n<div data-id=\"0e97549\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Anschrift</strong></p>\n</div>\n<div data-id=\"86116ac\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>Am Freibad 1, 22880 Wedel</p>\n</div>\n</div>\n<div data-id=\"b6622de\" data-element_type=\"section\">\n<div data-id=\"49199cf\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Routenplaner</strong></p>\n</div>\n<div data-id=\"1001d79\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"http://maps.google.de/maps?saddr=&amp;daddr=Am%20Freibad%201%2022880%20Wedel\" target=\"_blank\">Anfahrtsbeschreibung&nbsp;Badebucht Wedel</a></p>\n</div>\n</div>\n<div data-id=\"e7eb81d\" data-element_type=\"section\">\n<div data-id=\"8a1870d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Wertung</strong></p>\n</div>\n<div data-id=\"ca9e7f9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>offen/JG/AK</p>\n</div>\n</div>\n<div data-id=\"d30dad9\" data-element_type=\"section\">\n<div data-id=\"f91f49d\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Meldeschluss</strong></p>\n</div>\n<div data-id=\"35fad3a\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p>12. Oktober 2024 – 23:59 Uhr</p>\n</div>\n</div>\n<div data-id=\"8bf5119\" data-element_type=\"section\">\n<div data-id=\"9610710\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Weitere Infos</strong></p>\n</div>\n<div data-id=\"f9b1a35\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a href=\"https://wedel.dlrg.de/jugend/rolandpokal/\" target=\"_blank\" rel=\"noopener\">Eigene Homepage</a></p></div>\n</div>\n<div data-id=\"e54681e\" data-element_type=\"section\">\n<div data-id=\"0e9c6d9\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><strong>Ausschreibung</strong></p>\n</div>\n<div data-id=\"e27fc9c\" data-element_type=\"column\" data-widget_type=\"text-editor.default\">\n<p><a title=\"Ausschreibung\" href=\"https://rettungssport.com/wp-content/uploads/2021/01/Ankuendigung_fuer_einen_Wettkampf-8.pdf\" target=\"_blank\" rel=\"noopener\"><img loading=\"lazy\" src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\" alt=\"\" width=\"24\" height=\"24\" data-old-src=\"data:image/svg+xml,%3Csvg%20xmlns=\'http://www.w3.org/2000/svg\'%20viewBox=\'0%200%2024%2024\'%3E%3C/svg%3E\" data-lazy-src=\"https://rettungssport.com/wp-content/uploads/2020/04/baseline_picture_as_pdf_black_24dp.png\"> Ankuendigung_fuer_einen_Wettkampf-8.pdf</a></p></div>\n</div>\n<div data-id=\"772bf34\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"9325ea7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"7354068\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"80f1fa7\" data-element_type=\"section\">\n\n\n</div>\n<div data-id=\"b93cab3\" data-element_type=\"section\">\n\n\n</div>\n</div></div>','2024-11-07 22:00:00','2024-02-14 08:24:34.028','2024-02-14 08:24:34.028');
/*!40000 ALTER TABLE `RssItem` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Session`
--

DROP TABLE IF EXISTS `Session`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Session` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sessionToken` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Session_sessionToken_key` (`sessionToken`),
  KEY `Session_userId_idx` (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Session`
--

LOCK TABLES `Session` WRITE;
/*!40000 ALTER TABLE `Session` DISABLE KEYS */;
INSERT INTO `Session` VALUES ('cljy0vkzr00042o1fqc0wpgze','c8b01859-a9f1-407b-9c55-83853f100fad','cljy0vk9700002o1fp4i2hl41','2023-08-11 08:22:17.307');
INSERT INTO `Session` VALUES ('cljy1ldul000e2o1fjvrkoaeu','6d56e812-2642-4b93-9e82-5bce4e8472cc','cljy1lc5y000a2o1fnsy7mvlp','2023-08-10 08:40:37.724');
INSERT INTO `Session` VALUES ('cljzpnpu800012o7b1gghoj0f','9613aa86-6798-4bd4-8852-a1569c5845fa','cljy0vk9700002o1fp4i2hl41','2023-08-11 12:42:03.535');
INSERT INTO `Session` VALUES ('clk0xzdn800012o1ngzd1gcea','593c36dd-4228-4d57-9f7d-c17d2ac6f1b9','cljy1lc5y000a2o1fnsy7mvlp','2023-08-12 09:22:50.708');
INSERT INTO `Session` VALUES ('clk15mcvs00012oomn5slbcnc','5b78b2b9-25bc-4c84-b229-844eec89f7ac','cljy0vk9700002o1fp4i2hl41','2023-08-12 12:56:40.119');
INSERT INTO `Session` VALUES ('clk15mzhq00032oom65t4jpbv','ed70c723-ddb1-4dd7-a29f-6a45749fdfb5','cljy1lc5y000a2o1fnsy7mvlp','2023-08-12 12:57:09.422');
INSERT INTO `Session` VALUES ('clk1fiyp600012oi5rrhcpea7','95016c95-77b9-4718-be62-62cfae59ed1d','cljy0vk9700002o1fp4i2hl41','2023-08-12 17:33:57.930');
INSERT INTO `Session` VALUES ('clk2hx1c300012o2adeyqsl6e','cf84d6e2-7844-46ab-885f-b1199889ec89','cljy0vk9700002o1fp4i2hl41','2023-08-15 13:05:48.422');
INSERT INTO `Session` VALUES ('clk6macfw00012oyc1bartj5a','1adcb7e2-47a2-428c-a909-da92309b1c89','cljy1lc5y000a2o1fnsy7mvlp','2023-08-16 08:42:04.028');
INSERT INTO `Session` VALUES ('clk6mnlm90001jm0ficx6k8f7','ec6065c6-d4d9-4f2c-a90b-ce6d2616c2f1','cljy1lc5y000a2o1fnsy7mvlp','2023-08-16 08:52:22.448');
INSERT INTO `Session` VALUES ('clk6mqhp10003jm0flegddch7','9498fd88-2277-488f-82d6-5983278ef8bc','cljy1lc5y000a2o1fnsy7mvlp','2023-08-31 17:55:47.833');
INSERT INTO `Session` VALUES ('clk77yzqn0001l00fd9qe1xwj','57ccb3aa-0afc-4f11-87b2-49ac42e8f155','cljy0vk9700002o1fp4i2hl41','2023-08-19 08:49:45.671');
INSERT INTO `Session` VALUES ('clk7yywqu00012olsa1tn0bt3','70a3c8b8-2d76-45c8-b704-379e6754fcbc','cljy0vk9700002o1fp4i2hl41','2023-08-17 07:24:51.644');
INSERT INTO `Session` VALUES ('clk8jvrdw00012o3k1srrgfwu','73e9f865-8254-4a3b-ba7c-cc748b700e09','cljy0vk9700002o1fp4i2hl41','2023-08-17 17:10:16.666');
INSERT INTO `Session` VALUES ('clkau8pqp00012ouvuxe28soq','ac552aaf-7626-4991-8768-eeb390ff1001','cljy0vk9700002o1fp4i2hl41','2023-08-19 07:35:49.574');
INSERT INTO `Session` VALUES ('clkb1ymtu00012o2amjs93saf','f8455e12-f9b3-4b15-adc4-17be47015fdf','cljy0vk9700002o1fp4i2hl41','2023-08-19 11:11:56.177');
INSERT INTO `Session` VALUES ('clkca7w2z00012o8p6mbynstu','ef30d36e-53a6-4dca-ab5d-3142fe0b4044','cljy0vk9700002o1fp4i2hl41','2023-08-20 07:50:51.178');
INSERT INTO `Session` VALUES ('clkpw0s7l0001ld0f897h5him','fc1694a2-a18b-4f22-a354-b44bc4958167','cljy1lc5y000a2o1fnsy7mvlp','2023-08-29 20:22:11.408');
INSERT INTO `Session` VALUES ('clks1tjc60001jt0fkw0g9696','d37cc627-1dcf-4692-b655-a5bff7246064','cljy1lc5y000a2o1fnsy7mvlp','2023-08-31 08:40:03.365');
INSERT INTO `Session` VALUES ('clks4y0oh00078050gn4fui3y','41b8e716-34c0-46e1-add0-0a7139c05b74','clks4xzw000038050wj4y38h5','2023-08-31 10:07:31.312');
INSERT INTO `Session` VALUES ('clkscwqjc0003me0f5094qhrh','387f3387-c863-4508-92e5-9f84e8abae51','cljy1lc5y000a2o1fnsy7mvlp','2023-08-31 13:50:28.439');
INSERT INTO `Session` VALUES ('clksd226j0005me0fi4bdow2t','04ffeb6d-0650-4a35-8fd7-6eb5c4b6e8e1','cljy0vk9700002o1fp4i2hl41','2023-08-31 13:54:36.810');
INSERT INTO `Session` VALUES ('clkti39tb0002l70f4ghr9qqr','15e4271b-a84f-47ab-9743-4ca4e7d0c52c','clkti38bo0000l70f7s2jht0n','2023-09-01 09:03:17.614');
INSERT INTO `Session` VALUES ('clktjtpo1000180yeirukj4sf','490d2091-f179-40f2-959d-0c7014bca5b1','cljy1lc5y000a2o1fnsy7mvlp','2023-09-01 09:51:50.831');
INSERT INTO `Session` VALUES ('cll0pp4s200012o4a0bi5u37u','73db7ade-e939-4e6b-b215-7010c791b74d','cljy1lc5y000a2o1fnsy7mvlp','2023-09-06 10:10:38.057');
INSERT INTO `Session` VALUES ('cll3cekb900012oc7yiwte3ir','307a889d-1140-447c-9591-92d4b0aa8224','cljy0vk9700002o1fp4i2hl41','2023-09-08 06:21:48.491');
INSERT INTO `Session` VALUES ('cll5i5tkr00012oa03wnqlsq2','fffec05f-5614-42b5-ba88-0bf2b8a1c151','cljy0vk9700002o1fp4i2hl41','2023-09-09 18:38:30.642');
INSERT INTO `Session` VALUES ('cll92887g0001mf0f7qmqhy51','37ca26c4-56cf-41e8-a893-d4e81f99f375','cljy1lc5y000a2o1fnsy7mvlp','2023-09-12 06:23:33.771');
INSERT INTO `Session` VALUES ('cll9uv8fp00042o46k1b0z3zl','2e2214b9-9dab-4060-8cee-b6ae1190ea36','clks4xzw000038050wj4y38h5','2023-09-12 19:45:16.404');
INSERT INTO `Session` VALUES ('cll9wk19h0001la0fb8kpln04','4e59ac37-1728-42cb-b1c8-ab1c6e36c9c2','cljy1lc5y000a2o1fnsy7mvlp','2023-11-09 19:42:39.771');
INSERT INTO `Session` VALUES ('cllby2h7100012oc7scks1ay3','8cb727af-6e92-400d-95eb-f3f2c5438f4d','cljy0vk9700002o1fp4i2hl41','2023-09-14 06:50:25.549');
INSERT INTO `Session` VALUES ('cllf1lwqd00012oy4qwajpk0m','2c80522e-0acc-43bc-99e3-14c673662f92','cljy0vk9700002o1fp4i2hl41','2023-09-16 10:52:49.516');
INSERT INTO `Session` VALUES ('cllnfc6c200012ow0ecgvzl2j','44c4b04d-f18a-4645-971f-04ce3cfb7f39','cljy0vk9700002o1fp4i2hl41','2023-09-22 07:39:19.432');
INSERT INTO `Session` VALUES ('clm385ki700032o7sxqgv4m95','c7bc0406-a0a3-43a4-a7ad-9895d63f4bf0','cljy1lc5y000a2o1fnsy7mvlp','2023-10-03 09:02:32.719');
INSERT INTO `Session` VALUES ('clmenbbf400012or5ej1g66e7','a7557678-5751-4303-a4df-cd351e3f51ec','cljy0vk9700002o1fp4i2hl41','2023-10-11 08:52:23.047');
INSERT INTO `Session` VALUES ('clmer5c6a0004mc0fo95f1til','b5f0fb72-864f-4363-8108-e8e4d43ce3ef','clmer5a8f0000mc0fjqyukx9l','2023-11-08 18:25:03.193');
INSERT INTO `Session` VALUES ('clmfz5scw00012ou6fo7jfqtw','577bb197-0b83-447b-8e12-9ca5fef9f393','cljy0vk9700002o1fp4i2hl41','2023-10-12 07:11:46.640');
INSERT INTO `Session` VALUES ('clmhd05wt00012ob22dap4qn8','332589bf-26a9-45eb-9677-f2c9c5068905','cljy0vk9700002o1fp4i2hl41','2023-10-13 06:27:05.060');
INSERT INTO `Session` VALUES ('clmrf0dr800012o9z7mbor5m1','81be55bb-d6a4-4d50-af9c-f7fa35a5ecb8','cljy0vk9700002o1fp4i2hl41','2023-10-20 07:20:56.227');
INSERT INTO `Session` VALUES ('clnk12yix0001l00g1gtg0iu2','9ebc50d7-7a44-4ece-aed4-bdd507757b02','cll9thawg00002o46bq3mwqos','2023-11-10 13:04:50.843');
/*!40000 ALTER TABLE `Session` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Shop`
--

DROP TABLE IF EXISTS `Shop`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Shop` (
  `id` int NOT NULL AUTO_INCREMENT,
  `organizationId` int NOT NULL,
  `slug` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `privacyPolicyLink` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `termsAndConditionsLink` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Shop_slug_key` (`slug`),
  KEY `Shop_organizationId_idx` (`organizationId`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Shop`
--

LOCK TABLES `Shop` WRITE;
/*!40000 ALTER TABLE `Shop` DISABLE KEYS */;
INSERT INTO `Shop` VALUES (1,2,'neuenkirchen-wettringen','Team Wear - Neuenkirchen/Wettringen','https://neuenkirchen.dlrg.de/datenschutz-materialverkauf/','https://neuenkirchen.dlrg.de/agbs-materialverkauf/');
/*!40000 ALTER TABLE `Shop` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ShopCustomer`
--

DROP TABLE IF EXISTS `ShopCustomer`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ShopCustomer` (
  `id` int NOT NULL AUTO_INCREMENT,
  `externalId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `firstName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lastName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `invoiceAddressId` int NOT NULL,
  `shippingAddressId` int NOT NULL,
  `privacyPolicyAccepted` datetime(3) DEFAULT NULL,
  `termsAndConditionsAccepted` datetime(3) DEFAULT NULL,
  `dlrgManagerMembershipNumber` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ShopCustomer_invoiceAddressId_idx` (`invoiceAddressId`),
  KEY `ShopCustomer_shippingAddressId_idx` (`shippingAddressId`)
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ShopCustomer`
--

LOCK TABLES `ShopCustomer` WRITE;
/*!40000 ALTER TABLE `ShopCustomer` DISABLE KEYS */;
INSERT INTO `ShopCustomer` VALUES (1,'BBTSR43U9G4G8','John','Doe','','sb-xksdi27530730@personal.example.com',2,1,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (2,'8DM88QADG2W6C','Doktor','Rechnung','','felix37@example.com',4,3,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (3,'XYCEFEZFQUR9U','John','Doe','','limit@example.com',6,5,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (4,'UKEF8NPWZSGMQ','Anton','Doe','','anton@felix-gehring.de',8,7,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (5,'S8WJHVLNEFMVY','Veronika','Ewering','','veronika.oehmann@web.de',10,9,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (6,NULL,'Felix','Gehring','017680067017','felix.gehring@neuenkirchen.dlrg.de',12,11,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (7,NULL,'Felix','Gehring','017680067017','dlrg@felix-gehring.de',14,13,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (8,NULL,'Felix','Gehring','017680067017','felix.gehring@neuenkirchen.dlrg.de',16,15,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (9,NULL,'Felix','Gehring','017680067017','felix.gehring@neuenkirchen.dlrg.de',18,17,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (10,NULL,'Felix','Gehring','017680067017','felix.gehring@neuenkirchen.dlrg.de',20,19,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (11,NULL,'Katharina','Gehring','017687041935','katharinagehring@gmx.net',22,21,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (12,NULL,'Felix','Gehring','017680067017','dlrg@felix-gehring.de',24,23,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (13,NULL,'Marina','Storm','015756479067','Mgbmobil@gmail.com',26,25,NULL,NULL,'1321005100119');
INSERT INTO `ShopCustomer` VALUES (14,NULL,'Felix','Gehring','017680067017','mail@felix-gehring.de',28,27,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (15,NULL,'Karin','Wesseling','02557929392','kachri@gmx.de',30,29,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (16,NULL,'Sandra','Boy','017623963008','Sandra_93@gmx.de',32,31,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (17,NULL,'Karin','Wesseling','02557929392','kachri@gmx.de',34,33,NULL,NULL,'1321005700553');
INSERT INTO `ShopCustomer` VALUES (18,NULL,'Philipp','Rehr','01725422116','pikat@t-online.de',36,35,NULL,NULL,'1321005700277');
INSERT INTO `ShopCustomer` VALUES (19,NULL,'Johannes','Mense','01705809117','mensemarion9@gmail.com',38,37,NULL,NULL,'1321005700461');
INSERT INTO `ShopCustomer` VALUES (20,NULL,'Phil','Tappe','01721015088','andreastappe@gmx.de',40,39,NULL,NULL,'1321005700424');
INSERT INTO `ShopCustomer` VALUES (21,NULL,'Sandra','Boy','017623963008','Sandra_93@gmx.de',42,41,NULL,NULL,'1321005700319');
INSERT INTO `ShopCustomer` VALUES (22,NULL,'Carina','Essing','017664240838','carinacarina8686@gmail.com',44,43,NULL,NULL,'1321005100160');
INSERT INTO `ShopCustomer` VALUES (23,NULL,'Nina','Löcken','01749944122','bulla1412@aol.com',46,45,NULL,NULL,'1321005700233');
INSERT INTO `ShopCustomer` VALUES (24,NULL,'Bernd','Schlattmann','02568934310','bernd@hof-schlattmann.de',48,47,NULL,NULL,'1321005700383');
INSERT INTO `ShopCustomer` VALUES (25,NULL,'Anna','Hilbers','01729809786','hilbersverheyden@web.de',50,49,NULL,NULL,'1321005100161');
INSERT INTO `ShopCustomer` VALUES (26,NULL,'Birgit','Krey','05973 600983','sascha123Krey@gmail.com',52,51,NULL,NULL,'1321005700231');
INSERT INTO `ShopCustomer` VALUES (27,NULL,'Marcel','Evelt','01701884810','m.evelt@gmx.net',54,53,NULL,NULL,'1321005700485');
INSERT INTO `ShopCustomer` VALUES (28,NULL,'Sarah','Oude Kempers','015121689135','s.oude-kempers3@web.de',56,55,NULL,NULL,'1321005700561');
INSERT INTO `ShopCustomer` VALUES (29,NULL,'Jutta','Hüwe','015141676189','jutta.huewe@gmx.de',58,57,NULL,NULL,'1321005700545');
INSERT INTO `ShopCustomer` VALUES (30,NULL,'Stefanie','Schürmann','016097315277','steffi-schuermann@gmx.de',60,59,NULL,NULL,'1321005700583');
INSERT INTO `ShopCustomer` VALUES (31,NULL,'Sandra','Spenrath','015233814948','sandraspenrath@gmx.de',62,61,NULL,NULL,'1321005700579');
INSERT INTO `ShopCustomer` VALUES (32,NULL,'Tom','Zurhorst','01739523028','yv.groe@web.de',64,63,NULL,NULL,'1321005700558');
INSERT INTO `ShopCustomer` VALUES (33,NULL,'Louisa','Rabbers','01637189271','rabbersl@gmail.com',66,65,NULL,NULL,'1321005700093');
INSERT INTO `ShopCustomer` VALUES (34,NULL,'Marcel','van den Berg','015782330205','marcelvandenberg@mail.de',68,67,NULL,NULL,'1321005700342');
INSERT INTO `ShopCustomer` VALUES (35,NULL,'Anna-Lena','Harink','+4915159440259','boyannalena@yahoo.de',70,69,NULL,NULL,'1321005700595');
INSERT INTO `ShopCustomer` VALUES (36,NULL,'Andrea','Schlätker','01738600939','andrea.schlaetker@gmail.com',72,71,NULL,NULL,'1321005700399');
INSERT INTO `ShopCustomer` VALUES (37,NULL,'Nadine','Ruhkamp','015120107288','nadine.ruhkamp.nr@gmail.com',74,73,NULL,NULL,NULL);
INSERT INTO `ShopCustomer` VALUES (38,NULL,'Tanja','Lansmann','01605854064','tanja.lansmann@gmx.de',76,75,NULL,NULL,'1321005700505');
INSERT INTO `ShopCustomer` VALUES (39,NULL,'Bennet','Kempers','02553973738','dianakempers@gmx.de',78,77,NULL,NULL,'1321005700168');
INSERT INTO `ShopCustomer` VALUES (40,NULL,'Lorenz','Reinecke','017645654692','farmerulla@gmx.de',80,79,NULL,NULL,'1321005700445');
INSERT INTO `ShopCustomer` VALUES (41,NULL,'Nick','Essing','01788166336','nick.essing@web.de',82,81,NULL,NULL,'1321005700522');
INSERT INTO `ShopCustomer` VALUES (42,NULL,'Nadine','Ruhkamp','015120107288','nadine.ruhkamp.nr@gmail.com',84,83,NULL,NULL,'1321005700592');
INSERT INTO `ShopCustomer` VALUES (43,NULL,'Sandra','Linnemann','01799742818','Linnemannsandra@gmail.com',86,85,NULL,NULL,'1321005700309');
INSERT INTO `ShopCustomer` VALUES (44,NULL,'Christiane','Schinor','017622351899','christiane.schinor@gmail.com',88,87,NULL,NULL,'1321005700314');
INSERT INTO `ShopCustomer` VALUES (45,NULL,'Nadine','Jürriens-Modrezewski','01637819889','modi@gmx.net',90,89,NULL,NULL,'1321005700482');
INSERT INTO `ShopCustomer` VALUES (46,NULL,'Jonas','Homann','01729795699','and.homann@gmail.com',92,91,NULL,NULL,'1321005700431');
INSERT INTO `ShopCustomer` VALUES (47,NULL,'Anna','Schlenz','0163 2780055','anna.schlenz@neuenkirchen.dlrg.de',94,93,NULL,NULL,'1321005700320');
INSERT INTO `ShopCustomer` VALUES (48,NULL,'Julian','Linnemann','01732571918','Linnemann-stefanie@web.de',96,95,NULL,NULL,'1321005100042');
INSERT INTO `ShopCustomer` VALUES (49,NULL,'Anke','Klöckner','01628208420','anke.kloeckner@gmx.eu',98,97,NULL,NULL,'1321005700502');
INSERT INTO `ShopCustomer` VALUES (50,NULL,'Nico','Geisler','016094960591','ilona.geisler@web.de',100,99,NULL,NULL,'1321005700584');
INSERT INTO `ShopCustomer` VALUES (51,NULL,'Anke','Potthoff','+4925574169047','ankesanders@gmx.de',102,101,NULL,NULL,'1321005700575');
INSERT INTO `ShopCustomer` VALUES (52,NULL,'Katharina','Gehring','017680067017','katharinagehring@gmx.net',104,103,NULL,NULL,'1321005700331');
INSERT INTO `ShopCustomer` VALUES (53,NULL,'Petra','Linnemann','015774163797','petra.linnemann@googlemail.com',106,105,NULL,NULL,'1321005100089');
INSERT INTO `ShopCustomer` VALUES (54,NULL,'Heike','Kraft','0597396311','kraft.heike@gmx.de',108,107,NULL,NULL,'1321005700262');
INSERT INTO `ShopCustomer` VALUES (55,NULL,'Christiane','Schulte-Sutrum','02553977877','kicki1980@gmx.de',110,109,NULL,NULL,'1321005100086');
INSERT INTO `ShopCustomer` VALUES (56,NULL,'Dagmar','Dolleck','02557928365','dolleck.dagmar@gmail.com',112,111,NULL,NULL,'1321005700594');
/*!40000 ALTER TABLE `ShopCustomer` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ShopOrder`
--

DROP TABLE IF EXISTS `ShopOrder`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ShopOrder` (
  `id` int NOT NULL AUTO_INCREMENT,
  `customerId` int DEFAULT NULL,
  `externalId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('CREATED','COMPLETED','MARKED_AS_TEST') COLLATE utf8mb4_unicode_ci NOT NULL,
  `meta` json DEFAULT NULL,
  `shopId` int NOT NULL,
  `date` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ShopOrder_externalId_key` (`externalId`),
  KEY `ShopOrder_customerId_idx` (`customerId`),
  KEY `ShopOrder_shopId_idx` (`shopId`)
) ENGINE=InnoDB AUTO_INCREMENT=63 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ShopOrder`
--

LOCK TABLES `ShopOrder` WRITE;
/*!40000 ALTER TABLE `ShopOrder` DISABLE KEYS */;
INSERT INTO `ShopOrder` VALUES (1,NULL,'paypal_8TL05006WE2361624','MARKED_AS_TEST',NULL,1,'2023-10-23 07:08:37.939');
INSERT INTO `ShopOrder` VALUES (2,1,'paypal_56E534709C6516503','MARKED_AS_TEST',NULL,1,'2023-10-23 07:08:37.939');
INSERT INTO `ShopOrder` VALUES (3,NULL,'paypal_0WR65759AW680545V','MARKED_AS_TEST',NULL,1,'2023-10-23 07:08:37.939');
INSERT INTO `ShopOrder` VALUES (4,2,'paypal_9HU96459PN946564J','MARKED_AS_TEST',NULL,1,'2023-10-23 07:08:37.939');
INSERT INTO `ShopOrder` VALUES (5,3,'paypal_58698619KE6179825','MARKED_AS_TEST',NULL,1,'2023-10-23 07:08:37.939');
INSERT INTO `ShopOrder` VALUES (6,NULL,'paypal_58231172WY853774T','MARKED_AS_TEST',NULL,1,'2023-10-23 07:08:37.939');
INSERT INTO `ShopOrder` VALUES (7,4,'paypal_37T87428TC1516512','MARKED_AS_TEST',NULL,1,'2023-10-23 07:08:37.939');
INSERT INTO `ShopOrder` VALUES (8,NULL,'paypal_82G720219C9096141','MARKED_AS_TEST',NULL,1,'2023-10-23 07:08:37.939');
INSERT INTO `ShopOrder` VALUES (9,5,'paypal_0D317516B92934804','MARKED_AS_TEST',NULL,1,'2023-10-23 07:08:37.939');
INSERT INTO `ShopOrder` VALUES (10,NULL,'paypal_4NE70065SJ351442F','MARKED_AS_TEST',NULL,1,'2023-10-23 07:08:37.939');
INSERT INTO `ShopOrder` VALUES (11,6,NULL,'MARKED_AS_TEST',NULL,1,'2023-10-24 20:04:10.968');
INSERT INTO `ShopOrder` VALUES (12,NULL,NULL,'MARKED_AS_TEST',NULL,1,'2023-10-25 12:37:19.806');
INSERT INTO `ShopOrder` VALUES (13,7,NULL,'MARKED_AS_TEST',NULL,1,'2023-10-25 12:43:37.522');
INSERT INTO `ShopOrder` VALUES (14,8,NULL,'MARKED_AS_TEST',NULL,1,'2023-10-29 18:04:54.389');
INSERT INTO `ShopOrder` VALUES (15,9,NULL,'MARKED_AS_TEST',NULL,1,'2023-10-29 18:05:52.211');
INSERT INTO `ShopOrder` VALUES (16,10,NULL,'MARKED_AS_TEST',NULL,1,'2023-10-29 18:07:10.439');
INSERT INTO `ShopOrder` VALUES (17,11,NULL,'MARKED_AS_TEST',NULL,1,'2023-10-29 18:58:18.943');
INSERT INTO `ShopOrder` VALUES (18,12,NULL,'MARKED_AS_TEST',NULL,1,'2023-10-30 08:15:40.587');
INSERT INTO `ShopOrder` VALUES (19,13,NULL,'COMPLETED',NULL,1,'2023-10-30 08:28:21.589');
INSERT INTO `ShopOrder` VALUES (20,14,NULL,'MARKED_AS_TEST',NULL,1,'2023-10-30 08:32:20.072');
INSERT INTO `ShopOrder` VALUES (21,15,NULL,'MARKED_AS_TEST',NULL,1,'2023-10-30 08:36:57.128');
INSERT INTO `ShopOrder` VALUES (22,16,NULL,'MARKED_AS_TEST',NULL,1,'2023-10-30 11:55:25.374');
INSERT INTO `ShopOrder` VALUES (23,17,NULL,'COMPLETED',NULL,1,'2023-10-30 12:26:16.362');
INSERT INTO `ShopOrder` VALUES (24,18,NULL,'COMPLETED',NULL,1,'2023-10-30 13:29:18.205');
INSERT INTO `ShopOrder` VALUES (25,19,NULL,'COMPLETED',NULL,1,'2023-10-30 20:23:28.989');
INSERT INTO `ShopOrder` VALUES (26,20,NULL,'COMPLETED',NULL,1,'2023-10-31 06:51:03.969');
INSERT INTO `ShopOrder` VALUES (27,21,NULL,'COMPLETED',NULL,1,'2023-10-31 08:03:23.044');
INSERT INTO `ShopOrder` VALUES (28,22,NULL,'COMPLETED',NULL,1,'2023-11-01 13:23:16.457');
INSERT INTO `ShopOrder` VALUES (29,23,NULL,'COMPLETED',NULL,1,'2023-11-03 16:53:14.524');
INSERT INTO `ShopOrder` VALUES (30,24,NULL,'COMPLETED',NULL,1,'2023-11-03 20:07:40.812');
INSERT INTO `ShopOrder` VALUES (31,25,NULL,'COMPLETED',NULL,1,'2023-11-04 10:23:19.438');
INSERT INTO `ShopOrder` VALUES (32,26,NULL,'COMPLETED',NULL,1,'2023-11-05 18:29:41.853');
INSERT INTO `ShopOrder` VALUES (33,27,NULL,'COMPLETED',NULL,1,'2023-11-06 16:12:39.427');
INSERT INTO `ShopOrder` VALUES (34,28,NULL,'COMPLETED',NULL,1,'2023-11-06 17:51:15.010');
INSERT INTO `ShopOrder` VALUES (35,29,NULL,'COMPLETED',NULL,1,'2023-11-07 08:58:05.163');
INSERT INTO `ShopOrder` VALUES (36,30,NULL,'COMPLETED',NULL,1,'2023-11-08 10:46:39.194');
INSERT INTO `ShopOrder` VALUES (37,31,NULL,'COMPLETED',NULL,1,'2023-11-08 14:08:10.722');
INSERT INTO `ShopOrder` VALUES (38,32,NULL,'COMPLETED',NULL,1,'2023-11-08 17:25:08.236');
INSERT INTO `ShopOrder` VALUES (39,33,NULL,'COMPLETED',NULL,1,'2023-11-08 18:11:12.716');
INSERT INTO `ShopOrder` VALUES (40,34,NULL,'COMPLETED',NULL,1,'2023-11-08 18:25:35.903');
INSERT INTO `ShopOrder` VALUES (41,35,NULL,'COMPLETED',NULL,1,'2023-11-08 18:35:49.376');
INSERT INTO `ShopOrder` VALUES (42,36,NULL,'COMPLETED',NULL,1,'2023-11-08 18:46:04.636');
INSERT INTO `ShopOrder` VALUES (43,37,NULL,'MARKED_AS_TEST',NULL,1,'2023-11-08 19:22:24.367');
INSERT INTO `ShopOrder` VALUES (44,38,NULL,'COMPLETED',NULL,1,'2023-11-08 19:58:30.568');
INSERT INTO `ShopOrder` VALUES (45,39,NULL,'COMPLETED',NULL,1,'2023-11-08 20:37:38.521');
INSERT INTO `ShopOrder` VALUES (46,40,NULL,'COMPLETED',NULL,1,'2023-11-09 15:25:11.993');
INSERT INTO `ShopOrder` VALUES (47,41,NULL,'COMPLETED',NULL,1,'2023-11-09 21:15:37.873');
INSERT INTO `ShopOrder` VALUES (48,42,NULL,'COMPLETED',NULL,1,'2023-11-11 05:07:08.106');
INSERT INTO `ShopOrder` VALUES (49,43,NULL,'COMPLETED',NULL,1,'2023-11-11 09:30:03.577');
INSERT INTO `ShopOrder` VALUES (50,44,NULL,'COMPLETED',NULL,1,'2023-11-11 18:51:08.371');
INSERT INTO `ShopOrder` VALUES (51,45,NULL,'COMPLETED',NULL,1,'2023-11-12 09:03:04.649');
INSERT INTO `ShopOrder` VALUES (52,46,NULL,'COMPLETED',NULL,1,'2023-11-12 09:30:36.919');
INSERT INTO `ShopOrder` VALUES (53,47,NULL,'COMPLETED',NULL,1,'2023-11-12 14:31:21.892');
INSERT INTO `ShopOrder` VALUES (54,48,NULL,'COMPLETED',NULL,1,'2023-11-13 12:58:18.671');
INSERT INTO `ShopOrder` VALUES (55,49,NULL,'COMPLETED',NULL,1,'2023-11-15 17:05:19.317');
INSERT INTO `ShopOrder` VALUES (56,50,NULL,'COMPLETED',NULL,1,'2023-11-15 17:09:47.354');
INSERT INTO `ShopOrder` VALUES (57,51,NULL,'COMPLETED',NULL,1,'2023-11-15 18:10:47.151');
INSERT INTO `ShopOrder` VALUES (58,52,NULL,'COMPLETED',NULL,1,'2023-11-15 19:45:41.339');
INSERT INTO `ShopOrder` VALUES (59,53,NULL,'COMPLETED',NULL,1,'2023-11-15 20:47:36.913');
INSERT INTO `ShopOrder` VALUES (60,54,NULL,'COMPLETED',NULL,1,'2023-11-15 21:16:01.431');
INSERT INTO `ShopOrder` VALUES (61,55,NULL,'COMPLETED',NULL,1,'2023-11-15 21:24:29.973');
INSERT INTO `ShopOrder` VALUES (62,56,NULL,'COMPLETED',NULL,1,'2023-11-18 19:09:39.819');
/*!40000 ALTER TABLE `ShopOrder` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `TrainingGroup`
--

DROP TABLE IF EXISTS `TrainingGroup`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TrainingGroup` (
  `id` int NOT NULL AUTO_INCREMENT,
  `organizationId` int NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `TrainingGroup_organizationId_idx` (`organizationId`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TrainingGroup`
--

LOCK TABLES `TrainingGroup` WRITE;
/*!40000 ALTER TABLE `TrainingGroup` DISABLE KEYS */;
INSERT INTO `TrainingGroup` VALUES (1,2,'2015er Wettkampf','Std. 2, Bahn 1');
INSERT INTO `TrainingGroup` VALUES (2,2,'2017er','Std. 1, Bahn 1');
INSERT INTO `TrainingGroup` VALUES (3,8,'Test','Tesr');
INSERT INTO `TrainingGroup` VALUES (4,2,'2015er','Std. 1, Bahn 2');
INSERT INTO `TrainingGroup` VALUES (5,2,'2016er','Std. 1, Bahn 3');
INSERT INTO `TrainingGroup` VALUES (6,2,'2014er Wettkampf','Std. 2, Bahn 3');
INSERT INTO `TrainingGroup` VALUES (7,2,'2014er','Std. 2, Bahn 2');
INSERT INTO `TrainingGroup` VALUES (8,2,'2011er/2012er Wettkampf','Std. 3, Bahn 3');
INSERT INTO `TrainingGroup` VALUES (9,2,'2013er Wettkampf','Std. 3, Bahn 2');
INSERT INTO `TrainingGroup` VALUES (10,2,'2010-2007 männl.','Std. 4, Bahn 1');
INSERT INTO `TrainingGroup` VALUES (11,2,'2010-2007 weibl.','Std. 4, Bahn 2');
INSERT INTO `TrainingGroup` VALUES (12,2,'Fitness','Std. 4, Bahn 3');
INSERT INTO `TrainingGroup` VALUES (13,2,'2011er/2012er',' Std. 3, Bahn 1');
/*!40000 ALTER TABLE `TrainingGroup` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `TrainingSeries`
--

DROP TABLE IF EXISTS `TrainingSeries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TrainingSeries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `location` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `start` timestamp NOT NULL,
  `end` datetime(3) DEFAULT NULL,
  `durationMinutes` int NOT NULL,
  `recurringId` int NOT NULL,
  `trainingGroupId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `TrainingSeries_recurringId_idx` (`recurringId`),
  KEY `TrainingSeries_trainingGroupId_idx` (`trainingGroupId`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TrainingSeries`
--

LOCK TABLES `TrainingSeries` WRITE;
/*!40000 ALTER TABLE `TrainingSeries` DISABLE KEYS */;
INSERT INTO `TrainingSeries` VALUES (5,'Wettringen','Mittwochstraining','2023-09-13 15:45:00',NULL,45,5,1);
INSERT INTO `TrainingSeries` VALUES (7,'Wettringen','Mittwochstraining','2023-09-13 15:00:00',NULL,45,7,2);
INSERT INTO `TrainingSeries` VALUES (8,'Wettringen','Mittwochstraining','2023-09-13 15:00:00',NULL,45,8,4);
INSERT INTO `TrainingSeries` VALUES (9,'Wettringen','Mittwochstraining','2023-09-13 15:00:00',NULL,45,9,5);
INSERT INTO `TrainingSeries` VALUES (10,'Wettringen','Mittwochstraining','2023-09-13 15:45:00',NULL,45,10,6);
INSERT INTO `TrainingSeries` VALUES (11,'Wettringen','Mittwochstraining','2023-09-13 16:30:00',NULL,45,11,8);
INSERT INTO `TrainingSeries` VALUES (12,'Wettringen','Mittwochstraining','2023-09-13 15:45:00',NULL,45,12,7);
INSERT INTO `TrainingSeries` VALUES (13,'Wettringen','Mittwochstraining','2023-09-13 16:30:00',NULL,45,13,9);
INSERT INTO `TrainingSeries` VALUES (15,'Wettringen','Mittwochstraining','2023-09-13 17:15:00',NULL,45,15,10);
INSERT INTO `TrainingSeries` VALUES (16,'Wettringen','Mittwochstraining','2023-09-13 17:15:00',NULL,45,16,11);
INSERT INTO `TrainingSeries` VALUES (17,'Wettringen','Mittwochstraining','2023-09-13 17:15:00',NULL,45,17,12);
/*!40000 ALTER TABLE `TrainingSeries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `TrainingSession`
--

DROP TABLE IF EXISTS `TrainingSession`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TrainingSession` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `location` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `originalStart` timestamp NOT NULL,
  `start` timestamp NOT NULL,
  `durationMinutes` int NOT NULL,
  `trainingSeriesId` int DEFAULT NULL,
  `trainingGroupId` int DEFAULT NULL,
  `planId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `TrainingSession_trainingSeriesId_idx` (`trainingSeriesId`),
  KEY `TrainingSession_trainingGroupId_idx` (`trainingGroupId`),
  KEY `TrainingSession_planId_idx` (`planId`)
) ENGINE=InnoDB AUTO_INCREMENT=139 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TrainingSession`
--

LOCK TABLES `TrainingSession` WRITE;
/*!40000 ALTER TABLE `TrainingSession` DISABLE KEYS */;
INSERT INTO `TrainingSession` VALUES (10,'Mittwochstraining','Wettringen','2023-09-13 16:30:00','2023-09-13 16:30:00',45,13,9,NULL);
INSERT INTO `TrainingSession` VALUES (11,'Mittwochstraining','Wettringen','2023-09-13 15:45:00','2023-09-13 15:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (12,'Mittwochstraining','Wettringen','2023-09-13 15:45:00','2023-09-13 15:45:00',45,5,10,NULL);
INSERT INTO `TrainingSession` VALUES (13,'Mittwochstraining','Wettringen','2023-09-13 17:15:00','2023-09-13 17:15:00',45,15,10,NULL);
INSERT INTO `TrainingSession` VALUES (14,'Mittwochstraining','Wettringen','2023-09-13 17:15:00','2023-09-13 17:15:00',45,17,12,NULL);
INSERT INTO `TrainingSession` VALUES (15,'Mittwochstraining','Wettringen','2023-09-13 17:15:00','2023-09-13 17:15:00',45,16,11,NULL);
INSERT INTO `TrainingSession` VALUES (16,'Mittwochstraining','Wettringen','2023-09-13 15:00:00','2023-09-13 15:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (17,'Mittwochstraining','Wettringen','2023-09-20 15:00:00','2023-09-20 15:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (18,'Mittwochstraining','Wettringen','2023-09-13 15:00:00','2023-09-13 15:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (19,'Mittwochstraining','Wettringen','2023-09-20 17:15:00','2023-09-20 17:15:00',45,17,12,NULL);
INSERT INTO `TrainingSession` VALUES (20,'Mittwochstraining','Wettringen','2023-09-20 15:00:00','2023-09-20 15:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (21,'Mittwochstraining','Wettringen','2023-09-20 15:00:00','2023-09-20 15:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (22,'Mittwochstraining','Wettringen','2023-09-20 15:45:00','2023-09-20 15:45:00',45,12,7,NULL);
INSERT INTO `TrainingSession` VALUES (23,'Mittwochstraining','Wettringen','2023-09-20 15:45:00','2023-09-20 15:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (24,'Mittwochstraining','Wettringen','2023-09-20 15:45:00','2023-09-20 15:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (25,'Mittwochstraining','Wettringen','2023-09-20 16:30:00','2023-09-20 16:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (26,'Mittwochstraining','Wettringen','2023-09-27 15:00:00','2023-09-27 15:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (27,'Mittwochstraining','Wettringen','2023-09-27 15:00:00','2023-09-27 15:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (28,'Mittwochstraining','Wettringen','2023-09-27 15:00:00','2023-09-27 15:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (29,'Mittwochstraining','Wettringen','2023-09-27 15:45:00','2023-09-27 15:45:00',45,12,7,NULL);
INSERT INTO `TrainingSession` VALUES (30,'Mittwochstraining','Wettringen','2023-09-27 15:45:00','2023-09-27 15:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (31,'Mittwochstraining','Wettringen','2023-09-27 15:45:00','2023-09-27 15:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (32,'Mittwochstraining','Wettringen','2023-09-27 16:30:00','2023-09-27 16:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (33,'Mittwochstraining','Wettringen','2023-09-27 16:30:00','2023-09-27 16:30:00',45,13,9,NULL);
INSERT INTO `TrainingSession` VALUES (34,'Mittwochstraining','Wettringen','2023-09-27 17:15:00','2023-09-27 17:15:00',45,15,10,NULL);
INSERT INTO `TrainingSession` VALUES (35,'Mittwochstraining','Wettringen','2023-09-27 17:15:00','2023-09-27 17:15:00',45,16,11,NULL);
INSERT INTO `TrainingSession` VALUES (36,'Mittwochstraining','Wettringen','2023-09-27 17:15:00','2023-09-27 17:15:00',45,17,12,NULL);
INSERT INTO `TrainingSession` VALUES (37,'Mittwochstraining','Wettringen','2023-10-18 15:00:00','2023-10-18 15:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (38,'Mittwochstraining','Wettringen','2023-10-18 15:00:00','2023-10-18 15:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (39,'Mittwochstraining','Wettringen','2023-10-18 15:00:00','2023-10-18 15:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (40,'Mittwochstraining','Wettringen','2023-10-25 15:00:00','2023-10-25 15:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (41,'Mittwochstraining','Wettringen','2023-10-25 15:00:00','2023-10-25 15:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (42,'Mittwochstraining','Wettringen','2023-10-25 15:00:00','2023-10-25 15:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (43,'Mittwochstraining','Wettringen','2023-10-18 15:45:00','2023-10-18 15:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (44,'Mittwochstraining','Wettringen','2023-10-25 15:45:00','2023-10-25 15:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (45,'Mittwochstraining','Wettringen','2023-10-18 15:45:00','2023-10-18 15:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (46,'Mittwochstraining','Wettringen','2023-10-25 15:45:00','2023-10-25 15:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (47,'Mittwochstraining','Wettringen','2023-10-25 15:45:00','2023-10-25 15:45:00',45,12,7,NULL);
INSERT INTO `TrainingSession` VALUES (48,'Mittwochstraining','Wettringen','2023-10-25 16:30:00','2023-10-25 16:30:00',45,13,9,NULL);
INSERT INTO `TrainingSession` VALUES (49,'Mittwochstraining','Wettringen','2023-10-25 16:30:00','2023-10-25 16:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (50,'Mittwochstraining','Wettringen','2023-10-25 16:30:00','2023-10-25 16:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (51,'Mittwochstraining','Wettringen','2023-11-08 15:00:00','2023-11-08 15:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (52,'Mittwochstraining','Wettringen','2023-11-08 15:00:00','2023-11-08 15:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (53,'Mittwochstraining','Wettringen','2023-11-08 15:00:00','2023-11-08 15:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (54,'Mittwochstraining','Wettringen','2023-11-01 15:00:00','2023-11-01 15:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (55,'Mittwochstraining','Wettringen','2023-11-08 15:45:00','2023-11-08 15:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (56,'Mittwochstraining','Wettringen','2023-11-08 15:45:00','2023-11-08 15:45:00',45,12,7,NULL);
INSERT INTO `TrainingSession` VALUES (57,'Mittwochstraining','Wettringen','2023-11-08 15:45:00','2023-11-08 15:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (58,'Mittwochstraining','Wettringen','2023-11-08 16:30:00','2023-11-08 16:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (59,'Mittwochstraining','Wettringen','2023-11-15 15:45:00','2023-11-15 15:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (60,'Mittwochstraining','Wettringen','2023-11-15 15:45:00','2023-11-15 15:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (61,'Mittwochstraining','Wettringen','2023-11-15 15:45:00','2023-11-15 15:45:00',45,12,7,NULL);
INSERT INTO `TrainingSession` VALUES (62,'Mittwochstraining','Wettringen','2023-11-15 15:00:00','2023-11-15 15:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (63,'Mittwochstraining','Wettringen','2023-11-15 15:00:00','2023-11-15 15:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (64,'Mittwochstraining','Wettringen','2023-11-15 15:00:00','2023-11-15 15:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (65,'Mittwochstraining','Wettringen','2023-11-15 16:30:00','2023-11-15 16:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (66,'Mittwochstraining','Wettringen','2023-11-15 16:30:00','2023-11-15 16:30:00',45,13,9,NULL);
INSERT INTO `TrainingSession` VALUES (67,'Mittwochstraining','Wettringen','2023-10-11 16:30:00','2023-10-11 16:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (68,'Mittwochstraining','Wettringen','2023-10-18 16:30:00','2023-10-18 16:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (69,'Mittwochstraining','Wettringen','2023-11-15 15:00:00','2023-11-15 15:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (70,'Mittwochstraining','Wettringen','2023-11-01 16:45:00','2023-11-01 16:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (71,'Mittwochstraining','Wettringen','2023-10-11 15:45:00','2023-10-11 15:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (74,'Mittwochstraining','Wettringen','2023-10-25 17:15:00','2023-10-25 17:15:00',45,17,12,NULL);
INSERT INTO `TrainingSession` VALUES (75,'Mittwochstraining','Wettringen','2023-10-25 17:15:00','2023-10-25 17:15:00',45,16,11,NULL);
INSERT INTO `TrainingSession` VALUES (78,'Mittwochstraining','Wettringen','2023-11-22 16:00:00','2023-11-22 16:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (79,'Mittwochstraining','Wettringen','2023-11-22 17:30:00','2023-11-22 17:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (80,'Mittwochstraining','Wettringen','2023-11-22 17:30:00','2023-11-22 17:30:00',45,13,9,NULL);
INSERT INTO `TrainingSession` VALUES (81,'Mittwochstraining','Wettringen','2023-11-22 18:15:00','2023-11-22 18:15:00',45,15,10,NULL);
INSERT INTO `TrainingSession` VALUES (82,'Mittwochstraining','Wettringen','2023-11-22 16:45:00','2023-11-22 16:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (83,'Mittwochstraining','Wettringen','2023-11-29 16:45:00','2023-11-29 16:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (84,'Mittwochstraining','Wettringen','2023-11-29 16:00:00','2023-11-29 16:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (85,'Mittwochstraining','Wettringen','2023-11-29 16:00:00','2023-11-29 16:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (86,'Mittwochstraining','Wettringen','2023-11-29 16:00:00','2023-11-29 16:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (87,'Mittwochstraining','Wettringen','2023-11-29 16:45:00','2023-11-29 16:45:00',45,12,7,NULL);
INSERT INTO `TrainingSession` VALUES (88,'Mittwochstraining','Wettringen','2023-11-29 16:45:00','2023-11-29 16:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (89,'Mittwochstraining','Wettringen','2023-11-29 17:30:00','2023-11-29 17:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (90,'Mittwochstraining','Wettringen','2023-12-06 16:00:00','2023-12-06 16:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (91,'Mittwochstraining','Wettringen','2023-12-06 16:00:00','2023-12-06 16:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (92,'Mittwochstraining','Wettringen','2023-12-06 16:00:00','2023-12-06 16:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (93,'Mittwochstraining','Wettringen','2023-12-06 16:45:00','2023-12-06 16:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (94,'Mittwochstraining','Wettringen','2023-12-06 16:45:00','2023-12-06 16:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (95,'Mittwochstraining','Wettringen','2023-12-06 16:45:00','2023-12-06 16:45:00',45,12,7,NULL);
INSERT INTO `TrainingSession` VALUES (96,'Mittwochstraining','Wettringen','2023-12-06 17:30:00','2023-12-06 17:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (97,'Mittwochstraining','Wettringen','2023-12-06 17:30:00','2023-12-06 17:30:00',45,13,9,NULL);
INSERT INTO `TrainingSession` VALUES (98,'Mittwochstraining','Wettringen','2023-12-13 16:00:00','2023-12-13 16:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (99,'Mittwochstraining','Wettringen','2023-12-13 16:00:00','2023-12-13 16:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (100,'Mittwochstraining','Wettringen','2023-12-13 16:00:00','2023-12-13 16:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (101,'Mittwochstraining','Wettringen','2023-12-13 16:45:00','2023-12-13 16:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (102,'Mittwochstraining','Wettringen','2023-12-13 16:45:00','2023-12-13 16:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (103,'Mittwochstraining','Wettringen','2023-12-13 17:30:00','2023-12-13 17:30:00',45,13,9,NULL);
INSERT INTO `TrainingSession` VALUES (104,'Mittwochstraining','Wettringen','2023-12-13 17:30:00','2023-12-13 17:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (105,'Mittwochstraining','Wettringen','2023-12-20 16:00:00','2023-12-20 16:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (106,'Mittwochstraining','Wettringen','2023-12-20 16:00:00','2023-12-20 16:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (107,'Mittwochstraining','Wettringen','2023-12-20 16:00:00','2023-12-20 16:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (108,'Mittwochstraining','Wettringen','2023-12-20 16:45:00','2023-12-20 16:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (109,'Mittwochstraining','Wettringen','2023-12-20 16:45:00','2023-12-20 16:45:00',45,12,7,NULL);
INSERT INTO `TrainingSession` VALUES (110,'Mittwochstraining','Wettringen','2023-12-20 16:45:00','2023-12-20 16:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (111,'Mittwochstraining','Wettringen','2023-12-20 17:30:00','2023-12-20 17:30:00',45,11,8,NULL);
INSERT INTO `TrainingSession` VALUES (112,'Mittwochstraining','Wettringen','2023-12-20 17:30:00','2023-12-20 17:30:00',45,13,9,NULL);
INSERT INTO `TrainingSession` VALUES (113,'Mittwochstraining','Wettringen','2024-01-10 16:00:00','2024-01-10 16:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (114,'Mittwochstraining','Wettringen','2024-01-10 16:00:00','2024-01-10 16:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (115,'Mittwochstraining','Wettringen','2024-01-10 16:00:00','2024-01-10 16:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (116,'Mittwochstraining','Wettringen','2024-01-24 16:00:00','2024-01-24 16:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (117,'Mittwochstraining','Wettringen','2024-01-24 16:00:00','2024-01-24 16:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (118,'Mittwochstraining','Wettringen','2024-01-24 16:00:00','2024-01-24 16:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (119,'Mittwochstraining','Wettringen','2024-01-24 16:45:00','2024-01-24 16:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (120,'Mittwochstraining','Wettringen','2024-01-24 16:45:00','2024-01-24 16:45:00',45,12,7,NULL);
INSERT INTO `TrainingSession` VALUES (121,'Mittwochstraining','Wettringen','2024-01-24 16:45:00','2024-01-24 16:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (122,'Mittwochstraining','Wettringen','2024-02-07 16:00:00','2024-02-07 16:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (123,'Mittwochstraining','Wettringen','2024-02-07 16:00:00','2024-02-07 16:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (124,'Mittwochstraining','Wettringen','2024-02-07 16:00:00','2024-02-07 16:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (125,'Mittwochstraining','Wettringen','2024-02-07 16:45:00','2024-02-07 16:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (126,'Mittwochstraining','Wettringen','2024-02-07 16:45:00','2024-02-07 16:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (127,'Mittwochstraining','Wettringen','2024-02-07 16:45:00','2024-02-07 16:45:00',45,12,7,NULL);
INSERT INTO `TrainingSession` VALUES (128,'Mittwochstraining','Wettringen','2024-02-14 16:00:00','2024-02-14 16:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (129,'Mittwochstraining','Wettringen','2024-02-14 16:00:00','2024-02-14 16:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (130,'Mittwochstraining','Wettringen','2024-02-14 16:00:00','2024-02-14 16:00:00',45,8,4,NULL);
INSERT INTO `TrainingSession` VALUES (131,'Mittwochstraining','Wettringen','2024-02-14 16:45:00','2024-02-14 16:45:00',45,10,6,NULL);
INSERT INTO `TrainingSession` VALUES (132,'Mittwochstraining','Wettringen','2024-02-14 16:45:00','2024-02-14 16:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (133,'Mittwochstraining','Wettringen','2024-02-14 16:45:00','2024-02-14 16:45:00',45,12,7,NULL);
INSERT INTO `TrainingSession` VALUES (134,'Mittwochstraining','Wettringen','2024-02-21 16:00:00','2024-02-21 16:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (135,'Mittwochstraining','Wettringen','2024-02-21 16:00:00','2024-02-21 16:00:00',45,9,5,NULL);
INSERT INTO `TrainingSession` VALUES (136,'Mittwochstraining','Wettringen','2024-02-21 16:45:00','2024-02-21 16:45:00',45,5,1,NULL);
INSERT INTO `TrainingSession` VALUES (137,'Mittwochstraining','Wettringen','2024-02-21 16:00:00','2024-02-21 16:00:00',45,7,2,NULL);
INSERT INTO `TrainingSession` VALUES (138,'Mittwochstraining','Wettringen','2024-02-21 16:00:00','2024-02-21 16:00:00',45,8,4,NULL);
/*!40000 ALTER TABLE `TrainingSession` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `User`
--

DROP TABLE IF EXISTS `User`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `User` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emailVerified` datetime(3) DEFAULT NULL,
  `image` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `activeOrganizationId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_email_key` (`email`),
  KEY `User_activeOrganizationId_idx` (`activeOrganizationId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `User`
--

LOCK TABLES `User` WRITE;
/*!40000 ALTER TABLE `User` DISABLE KEYS */;
INSERT INTO `User` VALUES ('cljy0vk9700002o1fp4i2hl41','felix-gehring','sodefa@felix-gehring.de',NULL,'https://avatars.githubusercontent.com/u/104759627?v=4',2);
INSERT INTO `User` VALUES ('cljy1lc5y000a2o1fnsy7mvlp','Felix Gehring','github@felix-gehring.de',NULL,'https://avatars.githubusercontent.com/u/33294791?v=4',2);
INSERT INTO `User` VALUES ('clks4xzw000038050wj4y38h5','Felix Gehring','felix.gehring@neuenkirchen.dlrg.de','2023-11-22 08:06:54.505','https://lh3.googleusercontent.com/a/AAcHTtdL6H0BnOjhDaO6lYrLB2QDbyyziNpLs9KOIw0zlU36=s96-c',2);
INSERT INTO `User` VALUES ('clkti38bo0000l70f7s2jht0n',NULL,'lheschwester@gmx.de','2023-08-02 09:03:15.683',NULL,8);
INSERT INTO `User` VALUES ('cll9thawg00002o46bq3mwqos',NULL,'dlrg@felix-gehring.de','2023-10-29 15:32:25.745',NULL,12);
INSERT INTO `User` VALUES ('clmer5a8f0000mc0fjqyukx9l','Christiane Schinor','christiane.schinor@neuenkirchen.dlrg.de',NULL,'https://lh3.googleusercontent.com/a/ACg8ocIIfzbLbU2ZYBPW6be0h1CAWHpf_PLUI9PDu-Qxtxpd=s96-c',2);
INSERT INTO `User` VALUES ('clp8sibf40000l50f94q0mnng','Katharina Gehring','kathi87h@gmail.com',NULL,'https://lh3.googleusercontent.com/a/ACg8ocLJmjkjTHTEDXJEzzuzGBv1Xd8sgWL4xEkGxS8XvkoD=s96-c',14);
/*!40000 ALTER TABLE `User` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `VerificationToken`
--

DROP TABLE IF EXISTS `VerificationToken`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `VerificationToken` (
  `identifier` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires` datetime(3) NOT NULL,
  UNIQUE KEY `VerificationToken_token_key` (`token`),
  UNIQUE KEY `VerificationToken_identifier_token_key` (`identifier`,`token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `VerificationToken`
--

LOCK TABLES `VerificationToken` WRITE;
/*!40000 ALTER TABLE `VerificationToken` DISABLE KEYS */;
INSERT INTO `VerificationToken` VALUES ('felix.gehring@neuenkirchen.dlrg.de','0577585b0570abec9469ed15428d85f944e0a62ae113a5f4af3f0f117794a7f2','2023-10-22 15:40:02.165');
INSERT INTO `VerificationToken` VALUES ('christiane.schinor@gmail.com','098949ea398550ebe7377a431b5a6b577737a9384c1888d5bf8e5c5842afac86','2023-10-19 15:14:34.778');
INSERT INTO `VerificationToken` VALUES ('dlrg@felix-gehring.de','0b442ebbf4d56bb2331b9fba51ddd3f1e30edde7d52ca77afcf9c67444ea069c','2023-10-30 15:25:33.544');
INSERT INTO `VerificationToken` VALUES ('test@felix-gehring.de','0e4782a5ceb618e6c1b0c5bafb5083ee327af6e735e8c3c9b5028a87dcaba886','2023-08-13 17:51:38.106');
INSERT INTO `VerificationToken` VALUES ('mail@felix-gehring.de','1374bad1ddf2438fdb724a2852647de1605e90bb12507597b8c4e4db6a41758e','2023-08-02 17:19:58.685');
INSERT INTO `VerificationToken` VALUES ('christiane.schinor@gmail.com','1d8a026dc42d8a921e88d63733f2af444bb82e27e559fb5764ddeb72bd953689','2023-10-19 15:07:30.209');
INSERT INTO `VerificationToken` VALUES ('asdf@example.com','2066f357028f367f54bf25fa5f48aadf414c00447586bad1f091a0b8c1da56b8','2023-08-13 18:51:37.350');
INSERT INTO `VerificationToken` VALUES ('felix.gehring@neuenkirchen.dlrg.de','26b2975068aaca2c05edf7964f87e4052c60376ffe4d55bb9c30b4ef6da704ac','2023-08-02 16:49:50.449');
INSERT INTO `VerificationToken` VALUES ('adf@example.com','28efad48416c47d78e49c0ea4bf0817271eab42e625d24bce6b3e7a08e605662','2023-08-13 18:55:29.625');
INSERT INTO `VerificationToken` VALUES ('felix.gehring@neuenkirchen.dlrg.de','30e07c20f0444e54f345f609e0d8cf1a726d8c4433ef7a9dfde6fa1b680654c8','2023-08-02 17:04:49.131');
INSERT INTO `VerificationToken` VALUES ('dfkf@felix-gehring.de','3a98628800c44d04cc6c06b097adf5b990e5d5505275d1f0fd96f053febb3d6d','2023-08-13 20:11:05.377');
INSERT INTO `VerificationToken` VALUES ('felix.gehring@neuenkirchen.dlrg.de','6d8a1d11ab4837ce2c3b239a3d29853ab6970cbad1de3810df832f64ac77d872','2023-08-02 13:28:16.602');
INSERT INTO `VerificationToken` VALUES ('team@felix-gehring.de','7243dc8917fc6e61b3be2d31c1bbfbb27b93aa92ff17b8754ab41dc0e8e75de6','2023-08-13 18:28:12.277');
INSERT INTO `VerificationToken` VALUES ('asdf@example.com','975cae06ff4b0bf93c1b7f9c87abe4710e343c7161db2417007bcaf75f52aece','2023-08-13 18:55:12.341');
INSERT INTO `VerificationToken` VALUES ('felix.gehring@neuenkirchen.dlrg.de','9e76fc7433abd4ac34127c51b168a1ddab6f763adf86c6243d294bedf8129e8d','2023-10-30 15:16:01.781');
INSERT INTO `VerificationToken` VALUES ('felix@felix-gehring.de','a651ffe5c9f98eee0fd5a082b0bc5cfd8d8814a207c4819fe5c26a8fdca76fd5','2023-10-03 09:50:29.402');
INSERT INTO `VerificationToken` VALUES ('dlrg@felix-gehring.de','a71a344d988b8728943cae2175899d59a0daa7e2f7c39500e81efaf0fde5e763','2023-10-30 15:17:46.059');
INSERT INTO `VerificationToken` VALUES ('felix@example.com','b07e63c8c5bed71575faf63fd77da04b49270b824da2fc92fdaa86f4c432fe5f','2023-08-14 19:00:24.655');
INSERT INTO `VerificationToken` VALUES ('dlrg@felix-gehring.de','c76e1e7128e220069ac1a529432f9327706a3e5526dcef78b40c8324db3a0a98','2023-08-14 19:01:22.679');
INSERT INTO `VerificationToken` VALUES ('christiane.schinor@gmail.com','c80713578230ec5a2e0111fa626ca3b3f3c507a7ac0cc5322715b7d52d919e1c','2023-10-22 15:36:51.954');
INSERT INTO `VerificationToken` VALUES ('gehringfelix@gmx.de','f4b1b349431153ae1703c369127785574711f154dd4ff4ed6043e2149ae2aad5','2023-08-02 17:21:29.075');
INSERT INTO `VerificationToken` VALUES ('felix.gehring@neuenkirchen.dlrg.de','f6c29e5b1028bbf225d24e1d588b44bbba5ce9c632d3a26f77893738ad03e8cc','2023-08-14 17:20:55.534');
/*!40000 ALTER TABLE `VerificationToken` ENABLE KEYS */;
UNLOCK TABLES;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2024-06-11 11:47:16
